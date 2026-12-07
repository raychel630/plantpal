<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond($status, $payload)
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function normalizePlantName($value)
{
    $value = mb_strtolower(trim((string) $value), 'UTF-8');
    $normalized = preg_replace('/[^\p{L}\p{N}]+/u', ' ', $value);
    return trim(preg_replace('/\s+/u', ' ', $normalized));
}

function flattenNames($value)
{
    if (is_string($value)) {
        return [$value];
    }

    if (!is_array($value)) {
        return [];
    }

    $names = [];
    foreach ($value as $item) {
        $names = array_merge($names, flattenNames($item));
    }
    return $names;
}

function requestPerenual($path, $parameters, $apiKey)
{
    $parameters['key'] = $apiKey;
    $url = 'https://perenual.com/api/v2/' . $path . '?' . http_build_query($parameters);
    $request = curl_init($url);
    if ($request === false) {
        throw new RuntimeException('Could not start the plant-care API request.');
    }

    curl_setopt_array($request, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
        CURLOPT_USERAGENT => 'PlantPal/1.0',
    ]);

    $body = curl_exec($request);
    $status = (int) curl_getinfo($request, CURLINFO_RESPONSE_CODE);
    $curlError = curl_error($request);
    curl_close($request);

    if ($body === false) {
        throw new RuntimeException('Could not reach the plant-care provider: ' . $curlError);
    }
    if ($status === 401 || $status === 403) {
        throw new RuntimeException('The plant-care API key was rejected. Check PLANTPAL_PERENUAL_KEY.');
    }
    if ($status === 429) {
        throw new RuntimeException('The plant-care API rate limit was reached. Please try again later.');
    }
    if ($status < 200 || $status >= 300) {
        throw new RuntimeException('The plant-care provider returned HTTP ' . $status . '.');
    }

    $data = json_decode($body, true);
    if (!is_array($data)) {
        throw new RuntimeException('The plant-care provider returned invalid JSON.');
    }
    if (isset($data['error'])) {
        throw new RuntimeException('The plant-care provider rejected the lookup. Check the API key and account limits.');
    }

    return $data;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['error' => 'Use a GET request for plant-care lookups.']);
}

$name = trim((string) ($_GET['name'] ?? ''));
$scientificName = trim((string) ($_GET['scientificName'] ?? ''));
if (mb_strlen($name, 'UTF-8') > 100 || mb_strlen($scientificName, 'UTF-8') > 100 || ($name === '' && $scientificName === '')) {
    respond(400, ['error' => 'Provide a plant name of 100 characters or fewer.']);
}

$apiKey = trim((string) getenv('PLANTPAL_PERENUAL_KEY'));
if ($apiKey === '') {
    respond(503, ['error' => 'Plant-care lookup is not configured. Set PLANTPAL_PERENUAL_KEY in the PHP server environment.']);
}

$requestedNames = array_values(array_unique(array_filter([$name, $scientificName])));
$searchQueries = array_values(array_unique(array_filter([$scientificName, $name])));

try {
    $matchedPlant = null;
    foreach ($searchQueries as $query) {
        $search = requestPerenual('species-list', ['q' => $query, 'page' => 1], $apiKey);
        if (!isset($search['data']) || !is_array($search['data'])) {
            throw new RuntimeException('The plant-care provider returned an invalid species list.');
        }

        foreach ($search['data'] as $candidate) {
            if (!is_array($candidate)) {
                continue;
            }
            $candidateNames = array_merge(
                flattenNames($candidate['common_name'] ?? null),
                flattenNames($candidate['scientific_name'] ?? null),
                flattenNames($candidate['other_name'] ?? null)
            );
            $candidateNames = array_map('normalizePlantName', $candidateNames);
            foreach ($requestedNames as $requestedName) {
                if (in_array(normalizePlantName($requestedName), $candidateNames, true)) {
                    $matchedPlant = $candidate;
                    break 3;
                }
            }
        }
    }

    if (!$matchedPlant || !isset($matchedPlant['id']) || !is_numeric($matchedPlant['id'])) {
        respond(404, ['error' => 'No exact plant-care record matched this species. Its watering interval cannot be safely filled automatically.']);
    }

    $details = requestPerenual('species/details/' . rawurlencode((string) $matchedPlant['id']), [], $apiKey);
    $benchmark = $details['watering_general_benchmark'] ?? null;
    $benchmarkValue = is_array($benchmark) ? trim((string) ($benchmark['value'] ?? '')) : '';
    $benchmarkUnit = is_array($benchmark) ? strtolower(trim((string) ($benchmark['unit'] ?? ''))) : '';

    if (!preg_match('/^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?$/', $benchmarkValue, $range)) {
        respond(404, ['error' => 'The care record has no usable watering interval for this species.']);
    }

    $multiplier = 1;
    if (preg_match('/^weeks?$/', $benchmarkUnit)) {
        $multiplier = 7;
    } elseif (!preg_match('/^days?$/', $benchmarkUnit)) {
        respond(422, ['error' => 'The care record uses an unsupported watering interval unit.']);
    }

    $upperBound = isset($range[2]) && $range[2] !== '' ? (float) $range[2] : (float) $range[1];
    $recommendedFrequencyDays = (int) ceil($upperBound * $multiplier);
    if ($recommendedFrequencyDays < 1 || $recommendedFrequencyDays > 90) {
        respond(422, ['error' => 'The care record returned an implausible watering interval.']);
    }

    $scientificNames = flattenNames($details['scientific_name'] ?? $matchedPlant['scientific_name'] ?? null);
    $sunlight = flattenNames($details['sunlight'] ?? null);
    respond(200, [
        'source' => 'Perenual',
        'commonName' => (string) ($details['common_name'] ?? $matchedPlant['common_name'] ?? ''),
        'scientificName' => $scientificNames[0] ?? $scientificName,
        'watering' => (string) ($details['watering'] ?? ''),
        'benchmarkValue' => $benchmarkValue,
        'benchmarkUnit' => $benchmarkUnit,
        'recommendedFrequencyDays' => $recommendedFrequencyDays,
        'light' => implode(', ', $sunlight),
        'description' => (string) ($details['description'] ?? ''),
    ]);
} catch (RuntimeException $error) {
    error_log('Plant-care lookup failed: ' . $error->getMessage());
    respond(502, ['error' => $error->getMessage()]);
}

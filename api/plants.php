<?php
require_once __DIR__ . '/../includes/api_helpers.php';

apiStartSession();

function plantInputString($payload, $key, $label, $maximumLength, $default = '')
{
    $value = $payload[$key] ?? $default;
    if (!is_string($value)) {
        apiRespond(422, ['error' => $label . ' must be text.']);
    }

    $value = trim($value);
    if (mb_strlen($value, 'UTF-8') > $maximumLength) {
        apiRespond(422, ['error' => $label . ' is too long.']);
    }
    return $value;
}

function validatePlantPayload($payload)
{
    if (!is_array($payload)) {
        apiRespond(422, ['error' => 'Plant data must be an object.']);
    }

    $name = plantInputString($payload, 'name', 'Plant name', 70);
    if ($name === '') {
        apiRespond(422, ['error' => 'Plant name is required.']);
    }

    $room = plantInputString($payload, 'room', 'Room', 40);
    $allowedRooms = ['Living room', 'Bedroom', 'Office', 'Kitchen', 'Bathroom'];
    if (!in_array($room, $allowedRooms, true)) {
        apiRespond(422, ['error' => 'Choose a valid room.']);
    }

    $frequency = filter_var($payload['frequency'] ?? null, FILTER_VALIDATE_INT);
    if ($frequency === false || $frequency < 1 || $frequency > 90) {
        apiRespond(422, ['error' => 'Soil-check frequency must be between 1 and 90 days.']);
    }
    $health = filter_var($payload['health'] ?? 100, FILTER_VALIDATE_INT);
    if ($health === false || $health < 0 || $health > 100) {
        apiRespond(422, ['error' => 'Plant health must be between 0 and 100.']);
    }

    $lastWateredAt = $payload['lastWateredAt'] ?? null;
    if (
        !is_string($lastWateredAt)
        || strlen($lastWateredAt) > 50
        || !preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/', $lastWateredAt)
    ) {
        apiRespond(422, ['error' => 'A valid last-watered date is required.']);
    }
    try {
        $date = new DateTimeImmutable($lastWateredAt);
    } catch (Exception $error) {
        apiRespond(422, ['error' => 'A valid last-watered date is required.']);
    }

    $photo = $payload['photo'] ?? null;
    if ($photo !== null && !is_string($photo)) {
        apiRespond(422, ['error' => 'Plant photo must be a supported image.']);
    }
    if ($photo !== null && $photo !== '') {
        if (strlen($photo) > 1000000 || !preg_match('/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+\/]+=*$/', $photo)) {
            apiRespond(422, ['error' => 'Plant photo is invalid or too large.']);
        }
    }

    return [
        'name' => $name,
        'type' => plantInputString($payload, 'type', 'Plant type', 70),
        'room' => $room,
        'emoji' => plantInputString($payload, 'emoji', 'Plant emoji', 32, '🌿'),
        'frequency' => $frequency,
        'last_watered_at' => $date->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'),
        'health' => $health,
        'light' => plantInputString($payload, 'light', 'Light needs', 100, 'Indirect light'),
        'notes' => plantInputString($payload, 'notes', 'Notes', 4000),
        'care' => plantInputString($payload, 'care', 'Care notes', 5000),
        'photo' => $photo === '' ? null : $photo,
    ];
}

function plantResponse($row)
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'type' => $row['type'],
        'room' => $row['room'],
        'emoji' => $row['emoji'],
        'frequency' => (int) $row['frequency'],
        'lastWateredAt' => (new DateTimeImmutable($row['last_watered_at'], new DateTimeZone('UTC')))->format(DateTimeInterface::ATOM),
        'health' => (int) $row['health'],
        'light' => $row['light'],
        'notes' => $row['notes'],
        'care' => $row['care'],
        'photo' => $row['photo'],
    ];
}

function insertPlant($connection, $userId, $plant)
{
    $statement = $connection->prepare(
        'INSERT INTO plants (user_id, name, type, room, emoji, frequency, last_watered_at, health, light, notes, care, photo)
         VALUES (:user_id, :name, :type, :room, :emoji, :frequency, :last_watered_at, :health, :light, :notes, :care, :photo)'
    );
    $statement->execute([
        'user_id' => $userId,
        'name' => $plant['name'],
        'type' => $plant['type'],
        'room' => $plant['room'],
        'emoji' => $plant['emoji'],
        'frequency' => $plant['frequency'],
        'last_watered_at' => $plant['last_watered_at'],
        'health' => $plant['health'],
        'light' => $plant['light'],
        'notes' => $plant['notes'],
        'care' => $plant['care'],
        'photo' => $plant['photo'],
    ]);

    return findPlant($connection, $userId, (int) $connection->lastInsertId());
}

function findPlant($connection, $userId, $plantId)
{
    $statement = $connection->prepare('SELECT * FROM plants WHERE id = :id AND user_id = :user_id');
    $statement->execute(['id' => $plantId, 'user_id' => $userId]);
    $row = $statement->fetch();
    return $row ? plantResponse($row) : null;
}

try {
    $userId = apiRequireUserId();
    $connection = plantPalDatabase();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $statement = $connection->prepare('SELECT * FROM plants WHERE user_id = :user_id ORDER BY created_at DESC, id DESC');
        $statement->execute(['user_id' => $userId]);
        $userStatement = $connection->prepare('SELECT plants_initialized FROM users WHERE id = :id');
        $userStatement->execute(['id' => $userId]);
        $initialized = $userStatement->fetchColumn();
        if ($initialized === false) {
            apiRespond(401, ['error' => 'Sign in to continue.']);
        }
        apiRespond(200, [
            'plants' => array_map('plantResponse', $statement->fetchAll()),
            'initialized' => (bool) $initialized,
        ]);
    }

    if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
        header('Allow: GET, POST, PUT, DELETE');
        apiRespond(405, ['error' => 'This method is not supported.']);
    }

    apiRequireCsrf();
    if ($method === 'POST') {
        $payload = apiJsonInput();
        if (($payload['action'] ?? '') === 'initialize') {
            $initialPlants = $payload['plants'] ?? null;
            if (!is_array($initialPlants) || count($initialPlants) > 100) {
                apiRespond(422, ['error' => 'Plant import must contain no more than 100 plants.']);
            }
            $validatedPlants = array_map('validatePlantPayload', $initialPlants);
            $connection->beginTransaction();
            $userStatement = $connection->prepare('SELECT plants_initialized FROM users WHERE id = :id FOR UPDATE');
            $userStatement->execute(['id' => $userId]);
            $initialized = $userStatement->fetchColumn();
            if ($initialized === false) {
                $connection->rollBack();
                apiRespond(401, ['error' => 'Sign in to continue.']);
            }
            $count = $connection->prepare('SELECT COUNT(*) FROM plants WHERE user_id = :user_id');
            $count->execute(['user_id' => $userId]);
            $hasPlants = (int) $count->fetchColumn() !== 0;
            $wasInitialized = (bool) $initialized;
            $imported = [];
            if (!$wasInitialized && !$hasPlants) {
                foreach ($validatedPlants as $initialPlant) {
                    $imported[] = insertPlant($connection, $userId, $initialPlant);
                }
            }
            $connection->prepare('UPDATE users SET plants_initialized = 1 WHERE id = :id')->execute(['id' => $userId]);
            $connection->commit();
            if (!$imported && ($wasInitialized || $hasPlants)) {
                $statement = $connection->prepare('SELECT * FROM plants WHERE user_id = :user_id ORDER BY created_at DESC, id DESC');
                $statement->execute(['user_id' => $userId]);
                $imported = array_map('plantResponse', $statement->fetchAll());
            }
            apiRespond(200, ['plants' => $imported, 'initialized' => true, 'imported' => !$wasInitialized && !$hasPlants]);
        }

        $created = insertPlant($connection, $userId, validatePlantPayload($payload));
        apiRespond(201, ['plant' => $created]);
    }

    $plantId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($plantId === false || $plantId === null || $plantId < 1) {
        apiRespond(400, ['error' => 'A valid plant id is required.']);
    }

    if ($method === 'DELETE') {
        $statement = $connection->prepare('DELETE FROM plants WHERE id = :id AND user_id = :user_id');
        $statement->execute(['id' => $plantId, 'user_id' => $userId]);
        if ($statement->rowCount() === 0) {
            apiRespond(404, ['error' => 'Plant not found.']);
        }
        apiRespond(200, ['deleted' => true]);
    }

    $plant = validatePlantPayload(apiJsonInput());
    $statement = $connection->prepare(
        'UPDATE plants
         SET name = :name, type = :type, room = :room, emoji = :emoji, frequency = :frequency,
             last_watered_at = :last_watered_at, health = :health, light = :light, notes = :notes,
             care = :care, photo = :photo
         WHERE id = :id AND user_id = :user_id'
    );
    $plant['id'] = $plantId;
    $plant['user_id'] = $userId;
    $statement->execute($plant);
    $updated = findPlant($connection, $userId, $plantId);
    if ($updated === null) {
        apiRespond(404, ['error' => 'Plant not found.']);
    }
    apiRespond(200, ['plant' => $updated]);
} catch (PDOException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal plant database error: ' . $error->getMessage());
    apiRespond(500, ['error' => 'The plant request could not be completed.']);
} catch (RuntimeException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal plant request failed: ' . $error->getMessage());
    apiRespond(503, ['error' => $error->getMessage()]);
}

<?php
require_once __DIR__ . '/../includes/api_helpers.php';

apiStartSession();

function wishlistText($payload, $key, $label, $maximumLength, $required = false)
{
    $value = $payload[$key] ?? '';
    if (!is_string($value)) {
        apiRespond(422, ['error' => $label . ' must be text.']);
    }

    $value = trim($value);
    $length = mb_strlen($value, 'UTF-8');
    if ($length > $maximumLength || ($required && $length === 0)) {
        apiRespond(422, ['error' => $required ? $label . ' is required and must be no more than ' . $maximumLength . ' characters.' : $label . ' is too long.']);
    }
    return $value;
}

function validateWishlistItem($payload)
{
    if (!is_array($payload)) {
        apiRespond(422, ['error' => 'Wishlist item data must be an object.']);
    }

    $key = wishlistText($payload, 'key', 'Wishlist item key', 150, true);
    $frequencyValue = $payload['frequency'] ?? null;
    $frequency = null;
    if ($frequencyValue !== null && $frequencyValue !== '') {
        $frequency = filter_var($frequencyValue, FILTER_VALIDATE_INT);
        if ($frequency === false || $frequency < 1 || $frequency > 90) {
            apiRespond(422, ['error' => 'Wishlist soil-check frequency must be between 1 and 90 days.']);
        }
    }

    return [
        'key' => $key,
        'name' => wishlistText($payload, 'name', 'Plant name', 150, true),
        'scientificName' => wishlistText($payload, 'scientificName', 'Scientific name', 160),
        'commonName' => wishlistText($payload, 'commonName', 'Common name', 150),
        'emoji' => wishlistText($payload, 'emoji', 'Plant emoji', 32) ?: '🌿',
        'light' => wishlistText($payload, 'light', 'Light needs', 100),
        'water' => wishlistText($payload, 'water', 'Watering details', 200),
        'frequency' => $frequency,
        'care' => wishlistText($payload, 'care', 'Care notes', 4000),
        'notes' => wishlistText($payload, 'notes', 'Notes', 4000),
    ];
}

function wishlistItemResponse($row)
{
    return [
        'key' => $row['item_key'],
        'name' => $row['name'],
        'scientificName' => $row['scientific_name'],
        'commonName' => $row['common_name'],
        'emoji' => $row['emoji'],
        'light' => $row['light'],
        'water' => $row['water'],
        'frequency' => $row['frequency'] === null ? null : (int) $row['frequency'],
        'care' => $row['care'],
        'notes' => $row['notes'],
    ];
}

function wishlistList($connection, $userId)
{
    $statement = $connection->prepare('SELECT * FROM wishlist_items WHERE user_id = :user_id ORDER BY created_at DESC, id DESC');
    $statement->execute(['user_id' => $userId]);
    return array_map('wishlistItemResponse', $statement->fetchAll());
}

function wishlistFind($connection, $userId, $key)
{
    $statement = $connection->prepare('SELECT * FROM wishlist_items WHERE user_id = :user_id AND item_key = :item_key');
    $statement->execute(['user_id' => $userId, 'item_key' => $key]);
    $row = $statement->fetch();
    return $row ? wishlistItemResponse($row) : null;
}

function insertWishlistItem($connection, $userId, $item)
{
    $statement = $connection->prepare(
        'INSERT INTO wishlist_items (user_id, item_key, name, scientific_name, common_name, emoji, light, water, frequency, care, notes)
         VALUES (:user_id, :item_key, :name, :scientific_name, :common_name, :emoji, :light, :water, :frequency, :care, :notes)'
    );
    $statement->execute([
        'user_id' => $userId,
        'item_key' => $item['key'],
        'name' => $item['name'],
        'scientific_name' => $item['scientificName'],
        'common_name' => $item['commonName'],
        'emoji' => $item['emoji'],
        'light' => $item['light'],
        'water' => $item['water'],
        'frequency' => $item['frequency'],
        'care' => $item['care'],
        'notes' => $item['notes'],
    ]);
}

try {
    $userId = apiRequireUserId();
    $connection = plantPalDatabase();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        apiRespond(200, ['items' => wishlistList($connection, $userId)]);
    }

    if (!in_array($method, ['POST', 'DELETE'], true)) {
        header('Allow: GET, POST, DELETE');
        apiRespond(405, ['error' => 'This method is not supported.']);
    }

    apiRequireCsrf();

    if ($method === 'POST') {
        $payload = apiJsonInput();
        if (($payload['action'] ?? '') === 'initialize') {
            $items = $payload['items'] ?? null;
            if (!is_array($items) || count($items) > 500) {
                apiRespond(422, ['error' => 'Wishlist import must contain no more than 500 items.']);
            }
            $validatedItems = [];
            $seenKeys = [];
            foreach ($items as $item) {
                $validated = validateWishlistItem($item);
                if (!isset($seenKeys[$validated['key']])) {
                    $validatedItems[] = $validated;
                    $seenKeys[$validated['key']] = true;
                }
            }

            $connection->beginTransaction();
            $lockUser = $connection->prepare('SELECT id FROM users WHERE id = :id FOR UPDATE');
            $lockUser->execute(['id' => $userId]);
            if (!$lockUser->fetchColumn()) {
                $connection->rollBack();
                apiRespond(401, ['error' => 'Sign in to continue.']);
            }

            $migration = $connection->prepare('SELECT 1 FROM user_data_migrations WHERE user_id = :user_id AND migration_key = :migration_key');
            $migration->execute(['user_id' => $userId, 'migration_key' => 'wishlist_v1']);
            $imported = $migration->fetchColumn() === false;
            if ($imported) {
                foreach ($validatedItems as $item) {
                    insertWishlistItem($connection, $userId, $item);
                }
                $markMigration = $connection->prepare('INSERT INTO user_data_migrations (user_id, migration_key) VALUES (:user_id, :migration_key)');
                $markMigration->execute(['user_id' => $userId, 'migration_key' => 'wishlist_v1']);
            }
            $connection->commit();
            apiRespond(200, ['items' => wishlistList($connection, $userId), 'imported' => $imported]);
        }

        $item = validateWishlistItem($payload);
        try {
            insertWishlistItem($connection, $userId, $item);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                apiRespond(409, ['error' => 'That plant is already in your wishlist.']);
            }
            throw $error;
        }
        apiRespond(201, ['item' => wishlistFind($connection, $userId, $item['key'])]);
    }

    $key = $_GET['key'] ?? null;
    if (!is_string($key) || trim($key) === '' || strlen($key) > 150) {
        apiRespond(400, ['error' => 'A valid wishlist item key is required.']);
    }
    $statement = $connection->prepare('DELETE FROM wishlist_items WHERE user_id = :user_id AND item_key = :item_key');
    $statement->execute(['user_id' => $userId, 'item_key' => $key]);
    if ($statement->rowCount() === 0) {
        apiRespond(404, ['error' => 'Wishlist item not found.']);
    }
    apiRespond(200, ['deleted' => true]);
} catch (PDOException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal wishlist database error: ' . $error->getMessage());
    apiRespond(500, ['error' => 'The wishlist request could not be completed.']);
} catch (RuntimeException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal wishlist request failed: ' . $error->getMessage());
    apiRespond(503, ['error' => $error->getMessage()]);
}

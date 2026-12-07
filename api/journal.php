<?php
require_once __DIR__ . '/../includes/api_helpers.php';

apiStartSession();

function journalText($payload, $key, $label, $maximumLength, $required = false)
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

function validateJournalEntry($payload, $legacy = false)
{
    if (!is_array($payload)) {
        apiRespond(422, ['error' => 'Journal entry data must be an object.']);
    }

    $dateValue = $payload['date'] ?? null;
    if (
        !is_string($dateValue)
        || strlen($dateValue) > 50
        || !preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/', $dateValue)
    ) {
        apiRespond(422, ['error' => 'A valid journal date is required.']);
    }
    try {
        $date = new DateTimeImmutable($dateValue);
    } catch (Exception $error) {
        apiRespond(422, ['error' => 'A valid journal date is required.']);
    }

    $entry = [
        'title' => journalText($payload, 'title', 'Title', 70, true),
        'plant' => journalText($payload, 'plant', 'Plant name', 70),
        'note' => journalText($payload, 'note', 'Note', 500, true),
        'entry_date' => $date->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'),
    ];

    if ($legacy) {
        $legacyId = $payload['id'] ?? null;
        if (!is_string($legacyId) && !is_int($legacyId)) {
            apiRespond(422, ['error' => 'A valid legacy journal entry ID is required for import.']);
        }
        $legacyId = (string) $legacyId;
        if ($legacyId === '' || strlen($legacyId) > 64) {
            apiRespond(422, ['error' => 'A valid legacy journal entry ID is required for import.']);
        }
        $entry['legacy_id'] = $legacyId;
    }

    return $entry;
}

function journalEntryResponse($row)
{
    return [
        'id' => (int) $row['id'],
        'title' => $row['title'],
        'plant' => $row['plant'],
        'note' => $row['note'],
        'date' => (new DateTimeImmutable($row['entry_date'], new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s\Z'),
    ];
}

function journalList($connection, $userId)
{
    $statement = $connection->prepare('SELECT id, title, plant, note, entry_date FROM journal_entries WHERE user_id = :user_id ORDER BY entry_date DESC, id DESC');
    $statement->execute(['user_id' => $userId]);
    return array_map('journalEntryResponse', $statement->fetchAll());
}

function journalFind($connection, $userId, $entryId)
{
    $statement = $connection->prepare('SELECT id, title, plant, note, entry_date FROM journal_entries WHERE id = :id AND user_id = :user_id');
    $statement->execute(['id' => $entryId, 'user_id' => $userId]);
    $row = $statement->fetch();
    return $row ? journalEntryResponse($row) : null;
}

try {
    $userId = apiRequireUserId();
    $connection = plantPalDatabase();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        apiRespond(200, ['entries' => journalList($connection, $userId)]);
    }

    if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
        header('Allow: GET, POST, PUT, DELETE');
        apiRespond(405, ['error' => 'This method is not supported.']);
    }

    apiRequireCsrf();

    if ($method === 'POST') {
        $payload = apiJsonInput();
        if (($payload['action'] ?? '') === 'initialize') {
            $entries = $payload['entries'] ?? null;
            if (!is_array($entries) || count($entries) > 500) {
                apiRespond(422, ['error' => 'Journal import must contain no more than 500 entries.']);
            }
            $validatedEntries = [];
            $seenLegacyIds = [];
            foreach ($entries as $entry) {
                $validated = validateJournalEntry($entry, true);
                if (!isset($seenLegacyIds[$validated['legacy_id']])) {
                    $validatedEntries[] = $validated;
                    $seenLegacyIds[$validated['legacy_id']] = true;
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
            $migration->execute(['user_id' => $userId, 'migration_key' => 'journal_v1']);
            $imported = $migration->fetchColumn() === false;
            if ($imported) {
                $insert = $connection->prepare(
                    'INSERT IGNORE INTO journal_entries (user_id, legacy_id, title, plant, note, entry_date)
                     VALUES (:user_id, :legacy_id, :title, :plant, :note, :entry_date)'
                );
                foreach ($validatedEntries as $entry) {
                    $insert->execute([
                        'user_id' => $userId,
                        'legacy_id' => $entry['legacy_id'],
                        'title' => $entry['title'],
                        'plant' => $entry['plant'],
                        'note' => $entry['note'],
                        'entry_date' => $entry['entry_date'],
                    ]);
                }
                $markMigration = $connection->prepare('INSERT INTO user_data_migrations (user_id, migration_key) VALUES (:user_id, :migration_key)');
                $markMigration->execute(['user_id' => $userId, 'migration_key' => 'journal_v1']);
            }
            $connection->commit();
            apiRespond(200, ['entries' => journalList($connection, $userId), 'imported' => $imported]);
        }

        $entry = validateJournalEntry($payload);
        $statement = $connection->prepare(
            'INSERT INTO journal_entries (user_id, title, plant, note, entry_date)
             VALUES (:user_id, :title, :plant, :note, :entry_date)'
        );
        $statement->execute([
            'user_id' => $userId,
            'title' => $entry['title'],
            'plant' => $entry['plant'],
            'note' => $entry['note'],
            'entry_date' => $entry['entry_date'],
        ]);
        apiRespond(201, ['entry' => journalFind($connection, $userId, (int) $connection->lastInsertId())]);
    }

    $entryId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($entryId === false || $entryId === null || $entryId < 1) {
        apiRespond(400, ['error' => 'A valid journal entry ID is required.']);
    }

    if ($method === 'DELETE') {
        $statement = $connection->prepare('DELETE FROM journal_entries WHERE id = :id AND user_id = :user_id');
        $statement->execute(['id' => $entryId, 'user_id' => $userId]);
        if ($statement->rowCount() === 0) {
            apiRespond(404, ['error' => 'Journal entry not found.']);
        }
        apiRespond(200, ['deleted' => true]);
    }

    $entry = validateJournalEntry(apiJsonInput());
    $statement = $connection->prepare(
        'UPDATE journal_entries
         SET title = :title, plant = :plant, note = :note, entry_date = :entry_date
         WHERE id = :id AND user_id = :user_id'
    );
    $statement->execute([
        'title' => $entry['title'],
        'plant' => $entry['plant'],
        'note' => $entry['note'],
        'entry_date' => $entry['entry_date'],
        'id' => $entryId,
        'user_id' => $userId,
    ]);
    $updated = journalFind($connection, $userId, $entryId);
    if ($updated === null) {
        apiRespond(404, ['error' => 'Journal entry not found.']);
    }
    apiRespond(200, ['entry' => $updated]);
} catch (PDOException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal journal database error: ' . $error->getMessage());
    apiRespond(500, ['error' => 'The journal request could not be completed.']);
} catch (RuntimeException $error) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('PlantPal journal request failed: ' . $error->getMessage());
    apiRespond(503, ['error' => $error->getMessage()]);
}

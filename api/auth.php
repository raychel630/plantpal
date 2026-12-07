<?php
require_once __DIR__ . '/../includes/api_helpers.php';

apiStartSession();

function authUser($connection, $userId)
{
    $statement = $connection->prepare('SELECT id, name, email FROM users WHERE id = :id');
    $statement->execute(['id' => $userId]);
    $user = $statement->fetch();
    if (!$user) {
        return null;
    }

    return [
        'id' => (int) $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
    ];
}

function authInputString($payload, $key, $label, $maximumLength, $minimumLength = 1)
{
    $value = $payload[$key] ?? null;
    if (!is_string($value)) {
        apiRespond(422, ['error' => $label . ' is required.']);
    }

    $value = trim($value);
    $length = mb_strlen($value, 'UTF-8');
    if ($length < $minimumLength || $length > $maximumLength) {
        apiRespond(422, ['error' => $label . ' must be between ' . $minimumLength . ' and ' . $maximumLength . ' characters.']);
    }
    return $value;
}

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'GET') {
        $user = null;
        if (isset($_SESSION['user_id'])) {
            $user = authUser(plantPalDatabase(), (int) $_SESSION['user_id']);
            if ($user === null) {
                unset($_SESSION['user_id']);
                session_regenerate_id(true);
            }
        }
        apiRespond(200, [
            'authenticated' => $user !== null,
            'user' => $user,
            'csrfToken' => apiCsrfToken(),
        ]);
    }

    if ($method !== 'POST') {
        header('Allow: GET, POST');
        apiRespond(405, ['error' => 'Use GET or POST for this endpoint.']);
    }

    apiRequireCsrf();
    $payload = apiJsonInput();
    $action = $payload['action'] ?? '';
    if (!is_string($action)) {
        apiRespond(400, ['error' => 'Choose a valid account action.']);
    }

    $connection = plantPalDatabase();
    if ($action === 'register') {
        $name = authInputString($payload, 'name', 'Name', 70);
        $email = mb_strtolower(authInputString($payload, 'email', 'Email', 254), 'UTF-8');
        $password = $payload['password'] ?? null;
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            apiRespond(422, ['error' => 'Enter a valid email address.']);
        }
        if (!is_string($password) || strlen($password) < 8 || strlen($password) > 72) {
            apiRespond(422, ['error' => 'Password must be between 8 and 72 bytes.']);
        }

        try {
            $statement = $connection->prepare('INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :password_hash)');
            $statement->execute([
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            ]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                apiRespond(409, ['error' => 'An account with that email already exists.']);
            }
            throw $error;
        }

        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $connection->lastInsertId();
        apiRespond(201, [
            'authenticated' => true,
            'user' => authUser($connection, $_SESSION['user_id']),
            'csrfToken' => apiCsrfToken(),
        ]);
    }

    if ($action === 'login') {
        $email = mb_strtolower(authInputString($payload, 'email', 'Email', 254), 'UTF-8');
        $password = $payload['password'] ?? null;
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !is_string($password) || $password === '' || strlen($password) > 72) {
            apiRespond(422, ['error' => 'Enter a valid email and password.']);
        }

        $statement = $connection->prepare('SELECT id, password_hash FROM users WHERE email = :email');
        $statement->execute(['email' => $email]);
        $account = $statement->fetch();
        if (!$account || !password_verify($password, $account['password_hash'])) {
            apiRespond(401, ['error' => 'Email or password is incorrect.']);
        }

        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $account['id'];
        apiRespond(200, [
            'authenticated' => true,
            'user' => authUser($connection, $_SESSION['user_id']),
            'csrfToken' => apiCsrfToken(),
        ]);
    }

    if ($action === 'profile') {
        $userId = apiRequireUserId();
        $name = authInputString($payload, 'name', 'Name', 70);
        $email = mb_strtolower(authInputString($payload, 'email', 'Email', 254), 'UTF-8');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            apiRespond(422, ['error' => 'Enter a valid email address.']);
        }
        try {
            $statement = $connection->prepare('UPDATE users SET name = :name, email = :email WHERE id = :id');
            $statement->execute(['name' => $name, 'email' => $email, 'id' => $userId]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                apiRespond(409, ['error' => 'An account with that email already exists.']);
            }
            throw $error;
        }
        $user = authUser($connection, $userId);
        if ($user === null) {
            unset($_SESSION['user_id']);
            apiRespond(401, ['error' => 'Sign in to continue.']);
        }
        apiRespond(200, ['authenticated' => true, 'user' => $user]);
    }

    if ($action === 'logout') {
        apiRequireUserId();
        unset($_SESSION['user_id']);
        session_regenerate_id(true);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        apiRespond(200, ['authenticated' => false, 'csrfToken' => $_SESSION['csrf_token']]);
    }

    apiRespond(400, ['error' => 'Unknown account action.']);
} catch (PDOException $error) {
    error_log('PlantPal authentication database error: ' . $error->getMessage());
    apiRespond(500, ['error' => 'The account request could not be completed.']);
} catch (RuntimeException $error) {
    error_log('PlantPal authentication request failed: ' . $error->getMessage());
    apiRespond(503, ['error' => $error->getMessage()]);
}

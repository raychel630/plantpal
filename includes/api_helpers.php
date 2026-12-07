<?php
require_once __DIR__ . '/database.php';

function apiRespond($status, $payload)
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function apiStartSession()
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $scriptPath = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/api/index.php'));
    $appPath = dirname(dirname($scriptPath));
    if ($appPath === '.' || $appPath === DIRECTORY_SEPARATOR) {
        $appPath = '';
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => rtrim($appPath, '/') . '/',
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
}

function apiCsrfToken()
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function apiRequireCsrf()
{
    $provided = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $expected = (string) ($_SESSION['csrf_token'] ?? '');
    if ($provided === '' || $expected === '' || !hash_equals($expected, $provided)) {
        apiRespond(403, ['error' => 'Your session expired. Refresh the page and try again.']);
    }
}

function apiJsonInput()
{
    $contentType = strtolower(trim(explode(';', (string) ($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
    if ($contentType !== 'application/json') {
        apiRespond(415, ['error' => 'Send request data as JSON.']);
    }

    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 2000000) {
        apiRespond(413, ['error' => 'The request body is too large.']);
    }

    $payload = json_decode($raw, true);
    if (!is_array($payload) || json_last_error() !== JSON_ERROR_NONE) {
        apiRespond(400, ['error' => 'The request body must be valid JSON.']);
    }
    return $payload;
}

function apiRequireUserId()
{
    $userId = filter_var($_SESSION['user_id'] ?? null, FILTER_VALIDATE_INT);
    if ($userId === false || $userId === null || $userId < 1) {
        apiRespond(401, ['error' => 'Sign in to continue.']);
    }
    return $userId;
}

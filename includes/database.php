<?php

function plantPalDatabase()
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = getenv('PLANTPAL_DB_HOST') ?: '127.0.0.1';
    $database = getenv('PLANTPAL_DB_NAME') ?: 'plantpal';
    $username = getenv('PLANTPAL_DB_USER') ?: 'root';
    $password = getenv('PLANTPAL_DB_PASSWORD');
    if ($password === false) {
        $password = '';
    }

    try {
        $connection = new PDO(
            'mysql:host=' . $host . ';dbname=' . $database . ';charset=utf8mb4',
            $username,
            $password,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    } catch (PDOException $error) {
        error_log('PlantPal database connection failed: ' . $error->getMessage());
        throw new RuntimeException('The database is unavailable. Check that MySQL is running and PlantPal database settings are correct.');
    }

    return $connection;
}

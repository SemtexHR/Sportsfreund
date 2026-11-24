<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error'   => 'Methode nicht erlaubt',
    ]);
    exit;
}

require_once __DIR__ . '/../config/db.php';

$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody ?: '', true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error'   => 'Ungültige Parameter',
    ]);
    exit;
}

$username = trim((string)($input['username'] ?? ''));
$password = (string)($input['password'] ?? '');

$usernameLen = function_exists('mb_strlen') ? mb_strlen($username) : strlen($username);
$passwordLen = function_exists('mb_strlen') ? mb_strlen($password) : strlen($password);

if ($username === '' || $password === '' || $usernameLen > 100 || $passwordLen < 6) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error'   => 'Ungültige Parameter',
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    $checkStmt = $pdo->prepare('SELECT pk_userID FROM user WHERE name = :name LIMIT 1');
    $checkStmt->execute(['name' => $username]);

    if ($checkStmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'error'   => 'Username bereits vergeben',
        ]);
        exit;
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $insertStmt = $pdo->prepare(
        'INSERT INTO user (name, passwort_hash) VALUES (:name, :passwort_hash)'
    );
    $insertStmt->execute([
        'name'          => $username,
        'passwort_hash' => $passwordHash,
    ]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Nutzer erstellt',
    ]);
} catch (PDOException $e) {
    error_log('Create User PDO Error: ' . $e->getMessage());
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'error'   => 'Username bereits vergeben',
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Der Nutzer konnte nicht erstellt werden',
    ]);
} catch (Throwable $e) {
    error_log('Create User Error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Der Nutzer konnte nicht erstellt werden',
    ]);
}
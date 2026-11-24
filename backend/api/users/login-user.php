<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt',
    ]);
    exit;
}

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';

$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody ?: '', true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter',
    ]);
    exit;
}

$username = trim((string)($input['username'] ?? ''));
$password = (string)($input['password'] ?? '');

if ($username === '' || $password === '' || strlen($username) > 100) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter',
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare(
        'SELECT pk_userID, name, passwort_hash
         FROM user
         WHERE name = :name
         LIMIT 1'
    );

    $stmt->execute(['name' => $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['passwort_hash'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'error' => 'Username oder Passwort falsch',
        ]);
        exit;
    }

    $userId = (int)$user['pk_userID'];

    $token = createAccessToken($userId, $user['name']);
    $tokenHash = hashToken($token);

    $expiresAt = date(
        'Y-m-d H:i:s',
        time() + JWT_ACCESS_TTL
    );

    $tokenStmt = $pdo->prepare(
        'INSERT INTO usertoken (token_hash, expires_at, fk_userID)
         VALUES (:token_hash, :expires_at, :user_id)'
    );

    $tokenStmt->execute([
        'token_hash' => $tokenHash,
        'expires_at' => $expiresAt,
        'user_id' => $userId,
    ]);

    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Anmeldung erfolgreich',
        'data' => [
            'token' => $token,
        ],
    ]);

} catch (Throwable $e) {
    error_log('Login Error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Anmeldung fehlgeschlagen',
    ]);
}

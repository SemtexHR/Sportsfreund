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
require_once __DIR__ . '/../middleware/auth_middleware.php';

$authUser = requireAuth();

$token = getBearerToken();

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare(
        'DELETE FROM usertoken
         WHERE token_hash = :token_hash
         AND fk_userID = :user_id'
    );

    $stmt->execute([
        'token_hash' => hashToken($token),
        'user_id' => (int)$authUser['sub'],
    ]);

    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Abmeldung erfolgreich',
    ]);

} catch (Throwable $e) {
    error_log('Logout Error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Abmeldung fehlgeschlagen',
    ]);
}

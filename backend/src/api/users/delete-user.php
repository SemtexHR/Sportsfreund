<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error'   => 'Methode nicht erlaubt',
    ]);
    exit;
}

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$authUser = requireAuth();
$userId = (int)($authUser['sub'] ?? 0);

if ($userId <= 0) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error'   => 'Nicht autorisiert',
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('DELETE FROM usertoken WHERE fk_userID = :id');
    $stmt->execute(['id' => $userId]);
    $stmt = $pdo->prepare('DELETE FROM user WHERE pk_userID = :id');
    $stmt->execute(['id' => $userId]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error'   => 'Nutzer nicht gefunden',
        ]);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Nutzer gelöscht',
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'error'   => 'Nutzer kann wegen verknüpfter Einträge nicht gelöscht werden',
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Der Nutzer konnte nicht gelöscht werden',
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Der Nutzer konnte nicht gelöscht werden',
    ]);
}
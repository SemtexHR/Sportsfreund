<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt'
    ]);
    exit;
}

// JWT authentifizieren
$user = requireAuth();

// JSON einlesen
$data = json_decode(file_get_contents('php://input'), true);

if (
    !is_array($data) ||
    !isset($data['old_password'], $data['new_password']) ||
    !is_string($data['old_password']) ||
    !is_string($data['new_password']) ||
    $data['old_password'] === '' ||
    $data['new_password'] === ''
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

try {
    // Datenbankverbindung abrufen
    $pdo = getDbConnection();

    // Aktuelles Passwort laden
    $stmt = $pdo->prepare(
        "SELECT passwort_hash FROM user WHERE pk_userID = :id"
    );

    $stmt->execute([
        'id' => $user['sub']
    ]);

    $userData = $stmt->fetch();

    if (!$userData) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'error' => 'Nicht autorisiert'
        ]);
        exit;
    }

    // Altes Passwort überprüfen
    if (!password_verify(
        $data['old_password'],
        $userData['passwort_hash']
    )) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error' => 'Altes Passwort falsch'
        ]);
        exit;
    }

    // Neues Passwort hashen
    $newPasswordHash = password_hash(
        $data['new_password'],
        PASSWORD_DEFAULT
    );

    // Passwort aktualisieren
    $stmt = $pdo->prepare(
        "UPDATE user
         SET passwort_hash = :password
         WHERE pk_userID = :id"
    );

    $stmt->execute([
        'password' => $newPasswordHash,
        'id' => $user['sub']
    ]);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Passwort geändert'
    ]);

} catch (PDOException $e) {
    error_log('Change password DB error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Datenbankfehler'
    ]);
}

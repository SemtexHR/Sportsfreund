<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

header('Content-Type: application/json; charset=utf-8');

// Nur DELETE erlauben
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt'
    ]);
    exit;
}

// JWT überprüfen und Nutzer bestimmen
$user = requireAuth();

// Query-Parameter auslesen
$sportplatzId = $_GET['id'] ?? null;
$von = $_GET['von'] ?? null;
$bis = $_GET['bis'] ?? null;

// Parameter validieren
if (
    $sportplatzId === null ||
    filter_var($sportplatzId, FILTER_VALIDATE_INT) === false ||
    (int)$sportplatzId <= 0 ||
    !is_string($von) ||
    !is_string($bis) ||
    $von === '' ||
    $bis === ''
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: Vorhandenheit'
    ]);
    exit;
}

// Zeitstempel validieren und normalisieren
try {
    $utc = new DateTimeZone('UTC');

    $vonDate = new DateTimeImmutable($von);
    $bisDate = new DateTimeImmutable($bis);

    $vonDate = $vonDate->setTimezone($utc);
    $bisDate = $bisDate->setTimezone($utc);

    if ($bisDate <= $vonDate) {
        throw new InvalidArgumentException();
    }

    $vonDB = $vonDate->format('Y-m-d H:i:s');
    $bisDB = $bisDate->format('Y-m-d H:i:s');

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: Zeit'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // Sportplatz überprüfen
    $stmt = $pdo->prepare(
        "SELECT pk_sportplatzID
         FROM sportplatz
         WHERE pk_sportplatzID = :id"
    );

    $stmt->execute([
        'id' => (int)$sportplatzId
    ]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Sportplatz oder Anwesenheit nicht gefunden'
        ]);
        exit;
    }

    // Nur die eigene Anwesenheit löschen
    $stmt = $pdo->prepare(
        "DELETE FROM anwesenheit
         WHERE fk_sportplatzID = :sportplatz_id
         AND fk_userID = :user_id
         AND von_zeitpunkt = :von
         AND bis_zeitpunkt = :bis"
    );

    $stmt->execute([
        'sportplatz_id' => (int)$sportplatzId,
        'user_id' => $user['sub'],
        'von' => $vonDB,
        'bis' => $bisDB
    ]);

    // Prüfen, ob ein Eintrag gelöscht wurde
    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Sportplatz oder Anwesenheit nicht gefunden'
        ]);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Anwesenheit erfolgreich ausgetragen'
    ]);

} catch (PDOException $e) {
    error_log('Delete attendance error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Datenbankfehler'
    ]);
}

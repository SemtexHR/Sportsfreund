<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

header('Content-Type: application/json; charset=utf-8');

// Nur GET erlauben
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt'
    ]);
    exit;
}

// JWT überprüfen
requireAuth();

// Query-Parameter auslesen
$id = $_GET['id'] ?? null;
$zeit = $_GET['zeit'] ?? null;

// Sportplatz-ID validieren
if (
    $id === null ||
    filter_var($id, FILTER_VALIDATE_INT) === false ||
    (int)$id <= 0
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

try {
    // Zeitpunkt bestimmen
    if ($zeit === null || $zeit === '') {
        $dateTime = new DateTimeImmutable(
            'now',
            new DateTimeZone('UTC')
        );
    } else {
        $dateTime = new DateTimeImmutable($zeit);
    }

    // Einheitlich UTC verwenden
    $dateTime = $dateTime->setTimezone(
        new DateTimeZone('UTC')
    );

    $zeitpunktDB = $dateTime->format('Y-m-d H:i:s');
    $zeitpunktResponse = $dateTime->format('Y-m-d\TH:i:s\Z');

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // Prüfen, ob der Sportplatz existiert
    $stmt = $pdo->prepare(
        "SELECT pk_sportplatzID
         FROM sportplatz
         WHERE pk_sportplatzID = :id"
    );

    $stmt->execute([
        'id' => (int)$id
    ]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Sportplatz nicht gefunden'
        ]);
        exit;
    }

    // Personen zählen, die zum Zeitpunkt anwesend sind
    $stmt = $pdo->prepare(
        "SELECT COUNT(DISTINCT fk_userID) AS personen
         FROM anwesenheit
         WHERE fk_sportplatzID = :id
         AND von_zeitpunkt <= :zeit1
         AND bis_zeitpunkt >= :zeit2"
    );

    $stmt->execute([
        'id' => (int)$id,
        'zeit1' => $zeitpunktDB,
        'zeit2' => $zeitpunktDB
    ]);

    $result = $stmt->fetch();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => [
            'id' => (int)$id,
            'zeit' => $zeitpunktResponse,
            'personen' => (int)$result['personen']
        ]
    ]);

} catch (PDOException $e) {
    error_log('Anwesenheit query error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}

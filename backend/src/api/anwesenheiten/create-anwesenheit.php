<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

header('Content-Type: application/json; charset=utf-8');

// Nur POST erlauben
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt'
    ]);
    exit;
}

// JWT überprüfen und Nutzer bestimmen
$user = requireAuth();

// JSON einlesen
$data = json_decode(file_get_contents('php://input'), true);

// Parameter überprüfen
if (
    !is_array($data) ||
    !isset($data['sportplatz_id'], $data['von'], $data['bis']) ||
    filter_var($data['sportplatz_id'], FILTER_VALIDATE_INT) === false ||
    (int)$data['sportplatz_id'] <= 0 ||
    !is_string($data['von']) ||
    !is_string($data['bis'])
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: ID oder Vorhandenheit'
    ]);
    exit;
}

try {
    // ISO-8601-Zeitstempel parsen
    $von = new DateTimeImmutable($data['von']);
    $bis = new DateTimeImmutable($data['bis']);

    // In UTC umwandeln
    $utc = new DateTimeZone('UTC');

    $von = $von->setTimezone($utc);
    $bis = $bis->setTimezone($utc);

    // Prüfen, ob der Zeitraum gültig ist
    if ($bis <= $von) {
        throw new InvalidArgumentException();
    }

    $vonDB = $von->format('Y-m-d H:i:s');
    $bisDB = $bis->format('Y-m-d H:i:s');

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

    // Prüfen, ob der Sportplatz existiert
    $stmt = $pdo->prepare(
        "SELECT pk_sportplatzID
         FROM sportplatz
         WHERE pk_sportplatzID = :id"
    );

    $stmt->execute([
        'id' => (int)$data['sportplatz_id']
    ]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Sportplatz nicht gefunden'
        ]);
        exit;
    }

    // Anwesenheit eintragen
    $stmt = $pdo->prepare(
        "INSERT INTO anwesenheit
        (von_zeitpunkt, bis_zeitpunkt, fk_userID, fk_sportplatzID)
        VALUES (:von, :bis, :user_id, :sportplatz_id)"
    );

    $stmt->execute([
        'von' => $vonDB,
        'bis' => $bisDB,
        'user_id' => $user['sub'],
        'sportplatz_id' => (int)$data['sportplatz_id']
    ]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Anwesenheit erfolgreich eingetragen'
    ]);

} catch (PDOException $e) {
    error_log('Create attendance error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Datenbankfehler'
    ]);
}

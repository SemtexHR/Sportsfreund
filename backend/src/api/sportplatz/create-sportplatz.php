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

// Benutzer anhand des JWT bestimmen
$user = requireAuth();

// JSON einlesen
$data = json_decode(file_get_contents('php://input'), true);

// Parameter überprüfen
if (
    !is_array($data) ||
    !isset(
        $data['laengengrad'],
        $data['breitengrad'],
        $data['name'],
        $data['beschreibung']
    ) ||
    !is_numeric($data['laengengrad']) ||
    !is_numeric($data['breitengrad']) ||
    !is_string($data['name']) ||
    !is_string($data['beschreibung']) ||
    trim($data['name']) === '' ||
    trim($data['beschreibung']) === ''
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

$laengengrad = (float)$data['laengengrad'];
$breitengrad = (float)$data['breitengrad'];
$name = trim($data['name']);
$beschreibung = trim($data['beschreibung']);

// Koordinaten überprüfen
if (
    !is_finite($laengengrad) ||
    !is_finite($breitengrad) ||
    $laengengrad < -180 ||
    $laengengrad > 180 ||
    $breitengrad < -90 ||
    $breitengrad > 90 ||
    mb_strlen($name) > 100
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // Sportplatz speichern
    $stmt = $pdo->prepare(
        "INSERT INTO sportplatz
        (
            name,
            adresse,
            beschriebung,
            laengengrad,
            breitengrad,
            fk_erstellt_von
        )
        VALUES
        (
            :name,
            '',
            :beschreibung,
            :laengengrad,
            :breitengrad,
            :user_id
        )"
    );

    $stmt->execute([
        'name' => $name,
        'beschreibung' => $beschreibung,
        'laengengrad' => $laengengrad,
        'breitengrad' => $breitengrad,
        'user_id' => $user['sub']
    ]);

    $sportplatzId = (int)$pdo->lastInsertId();

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Sportplatz erstellt',
        'data' => [
            'id' => $sportplatzId
        ]
    ]);

} catch (PDOException $e) {
    error_log('Create sportplatz error: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Der Sportplatz konnte nicht erstellt werden'
    ]);
}

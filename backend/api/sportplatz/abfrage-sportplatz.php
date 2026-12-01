<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Methode nicht erlaubt'
    ]);
    exit;
}

// Authentifizierung
requireAuth();

// Parameter einlesen
$breitengrad = $_GET['breitengrad'] ?? null;
$laengengrad = $_GET['laengengrad'] ?? null;
$umkreis = $_GET['umkreis'] ?? null;

// Parameter validieren
if (
    $breitengrad === null ||
    $laengengrad === null ||
    $umkreis === null ||
    !is_numeric($breitengrad) ||
    !is_numeric($laengengrad) ||
    !is_numeric($umkreis)
) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter'
    ]);
    exit;
}

$breitengrad = (float)$breitengrad;
$laengengrad = (float)$laengengrad;
$umkreis = (float)$umkreis;

// Wertebereiche prüfen
if (
    !is_finite($breitengrad) ||
    !is_finite($laengengrad) ||
    !is_finite($umkreis) ||
    $breitengrad < -90 ||
    $breitengrad > 90 ||
    $laengengrad < -180 ||
    $laengengrad > 180 ||
    $umkreis <= 0 ||
    $umkreis > 20000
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

    $sql = "
        SELECT
            s.pk_sportplatzID AS id,
            s.name,
            s.breitengrad,
            s.laengengrad,
            s.beschriebung AS beschreibung,
            (
                6371 * ACOS(
                    LEAST(1, GREATEST(-1,
                        COS(RADIANS(:standort_breitengrad_1))
                        * COS(RADIANS(s.breitengrad))
                        * COS(
                            RADIANS(s.laengengrad)
                            - RADIANS(:standort_laengengrad)
                        )
                        + SIN(RADIANS(:standort_breitengrad_2))
                        * SIN(RADIANS(s.breitengrad))
                    ))
                )
            ) AS entfernung
        FROM sportplatz s
        HAVING entfernung <= :umkreis
        ORDER BY entfernung ASC
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        'standort_breitengrad_1' => $breitengrad,
        'standort_breitengrad_2' => $breitengrad,
        'standort_laengengrad' => $laengengrad,
        'umkreis' => $umkreis
    ]);

    $sportplaetze = $stmt->fetchAll();

    // Datentypen für JSON vereinheitlichen
    foreach ($sportplaetze as &$sportplatz) {
        $sportplatz['id'] = (int)$sportplatz['id'];
        $sportplatz['breitengrad'] = (float)$sportplatz['breitengrad'];
        $sportplatz['laengengrad'] = (float)$sportplatz['laengengrad'];
    }
    unset($sportplatz);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $sportplaetze
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Sportplätze abfragen: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Datenbankfehler'
    ]);
}

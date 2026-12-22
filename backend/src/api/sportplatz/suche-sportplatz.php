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
$name = trim($_GET['name'] ?? '');
$breitengrad = $_GET['breitengrad'] ?? null;
$laengengrad = $_GET['laengengrad'] ?? null;
$zeit = $_GET['zeit'] ?? null;

// Name validieren
if (mb_strlen($name) < 2) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: Name'
    ]);
    exit;
}

// Koordinaten müssen gemeinsam angegeben werden
if (($breitengrad === null) !== ($laengengrad === null)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: Sowohl Länge als auch Breite angeben'
    ]);
    exit;
}

$mitStandort = $breitengrad !== null;

if ($mitStandort) {
    if (
        !is_numeric($breitengrad) ||
        !is_numeric($laengengrad)
    ) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Ungültige Parameter: Position'
        ]);
        exit;
    }

    $breitengrad = (float)$breitengrad;
    $laengengrad = (float)$laengengrad;

    if (
        !is_finite($breitengrad) ||
        !is_finite($laengengrad) ||
        $breitengrad < -90 ||
        $breitengrad > 90 ||
        $laengengrad < -180 ||
        $laengengrad > 180
    ) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Ungültige Parameter: Position'
        ]);
        exit;
    }
}

// Zeitpunkt validieren und in UTC umwandeln
try {
    if ($zeit !== null) {
        if (!is_string($zeit) || trim($zeit) === '') {
            throw new InvalidArgumentException();
        }

        $zeitpunkt = new DateTimeImmutable($zeit);
    } else {
        $zeitpunkt = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    }

    $zeitpunkt = $zeitpunkt->setTimezone(new DateTimeZone('UTC'));
    $zeitSql = $zeitpunkt->format('Y-m-d H:i:s');

} catch (Throwable $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Ungültige Parameter: Zeit'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // Entfernung nur berechnen, wenn Koordinaten vorhanden sind
    if ($mitStandort) {
        
        $sql = "
            SELECT
                s.pk_sportplatzID AS id,
                s.name,
                s.breitengrad,
                s.laengengrad,
                s.beschriebung AS beschreibung,
                COUNT(DISTINCT a.fk_userID) AS personen,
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
            LEFT JOIN anwesenheit a
                ON a.fk_sportplatzID = s.pk_sportplatzID
                AND a.von_zeitpunkt <= :zeit_von
                AND a.bis_zeitpunkt >= :zeit_bis
            WHERE LOWER(s.name) LIKE LOWER(:name)
            GROUP BY
                s.pk_sportplatzID,
                s.name,
                s.breitengrad,
                s.laengengrad,
                s.beschriebung
            ORDER BY entfernung ASC, s.name ASC
        ";

        $stmt = $pdo->prepare($sql);

        $stmt->execute([
            'standort_breitengrad_1' => $breitengrad,
            'standort_breitengrad_2' => $breitengrad,
            'standort_laengengrad' => $laengengrad,
            'zeit_von' => $zeitSql,
            'zeit_bis' => $zeitSql,
            'name' => '%' . $name . '%'
        ]);


    } else {
        $sql = "
            SELECT
                s.pk_sportplatzID AS id,
                s.name,
                s.breitengrad,
                s.laengengrad,
                s.beschriebung AS beschreibung,
                COUNT(DISTINCT a.fk_userID) AS personen
            FROM sportplatz s
            LEFT JOIN anwesenheit a
                ON a.fk_sportplatzID = s.pk_sportplatzID
                AND a.von_zeitpunkt <= :zeit_von
                AND a.bis_zeitpunkt >= :zeit_bis
            WHERE LOWER(s.name) LIKE LOWER(:name)
            GROUP BY
                s.pk_sportplatzID,
                s.name,
                s.breitengrad,
                s.laengengrad,
                s.beschriebung
            ORDER BY s.name ASC
        ";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            'zeit_von' => $zeitSql,
            'zeit_bis' => $zeitSql,
            'name' => '%' . $name . '%'
        ]);
    }

    $sportplaetze = $stmt->fetchAll();

    // Datentypen für JSON vereinheitlichen
    foreach ($sportplaetze as &$sportplatz) {
        $sportplatz['id'] = (int)$sportplatz['id'];
        $sportplatz['breitengrad'] = (float)$sportplatz['breitengrad'];
        $sportplatz['laengengrad'] = (float)$sportplatz['laengengrad'];
        $sportplatz['personen'] = (int)$sportplatz['personen'];

        if ($mitStandort) {
            $sportplatz['entfernung'] =
                round((float)$sportplatz['entfernung'], 2);
        }
    }
    unset($sportplatz);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $sportplaetze
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    error_log('Sportplatzsuche: ' . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}

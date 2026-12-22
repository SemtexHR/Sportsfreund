<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '';
$path = preg_replace('#^/api/?#', '', $uriPath);
$path = trim((string)$path, '/');

$routes = [
    'GET' => [
        'anwesenheit' =>  __DIR__ . '/anwesenheiten/get-anwesenheit.php',
        'sportplaetze/suche' => __DIR__ . '/sportplatz/suche-sportplatz.php',
        'sportplaetze' => __DIR__ . '/sportplatz/abfrage-sportplatz.php',

    ],
    'POST' => [
        'user'        => __DIR__ . '/users/create-user.php',
        'user/login'  => __DIR__ . '/users/login-user.php',
        'user/logout' => __DIR__ . '/users/logout-user.php',
        'user/changepw' => __DIR__ . '/users/change-password.php',
        'anwesenheit' => __DIR__ . '/anwesenheiten/create-anwesenheit.php',
        'sportplaetze' => __DIR__ . '/sportplatz/create-sportplatz.php',
    ],
    'DELETE' => [
        'user' => __DIR__ . '/users/delete-user.php',
        'anwesenheit' => __DIR__ . '/anwesenheiten/delete-anwesenheit.php',
    ],
];

if (isset($routes[$method][$path])) {
    require $routes[$method][$path];
    exit;
}

// Prüfen, ob der Pfad für eine andere Methode existiert -> 405 statt 404
foreach ($routes as $allowedMethod => $methodRoutes) {
    if (isset($methodRoutes[$path])) {
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'error'   => 'Methode nicht erlaubt',
        ]);
        exit;
    }
}

http_response_code(404);
echo json_encode([
    'success' => false,
    'error'   => 'Endpoint nicht gefunden',
]);
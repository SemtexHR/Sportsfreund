<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/jwt.php';

/**
 * Liest den Bearer-Token aus dem Request-Header aus.
 */
function getBearerToken(): ?string
{
    $authHeader = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($authHeader === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $key => $value) {
                if (strtolower((string)$key) === 'authorization') {
                    $authHeader = (string)$value;
                    break;
                }
            }
        }
    }

    if (!preg_match('/^Bearer\s+(\S+)$/i', trim($authHeader), $matches)) {
        return null;
    }

    return $matches[1];
}

/**
 * Erzwingt einen gültigen JWT Access-Token und liefert das decodierte Payload zurück.
 */
function requireAuth(): array
{
    $token = getBearerToken();
    if ($token === null) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'error'   => 'Nicht autorisiert',
        ]);
        exit;
    }

    $payload = verifyAccessToken($token);
    if ($payload === null || empty($payload['sub'])) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'error'   => 'Nicht autorisiert',
        ]);
        exit;
    }

    return $payload;
}
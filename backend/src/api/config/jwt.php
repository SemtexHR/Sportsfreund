<?php
declare(strict_types=1);

const JWT_SECRET = 'Langer_Langer_Sehr_Langer_String_123412341234';
const JWT_ISSUER = 'sportsfreund-api';
const JWT_ACCESS_TTL = 900;      // 15 Minuten
const JWT_REFRESH_TTL = 1209600; // 14 Tage

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string|false
{
    $remainder = strlen($data) % 4;
    if ($remainder > 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function createAccessToken(int $userId, string $name): string
{
    $header = base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT'], JSON_THROW_ON_ERROR));
    $now = time();
    $payload = base64UrlEncode(json_encode([
        'iss' => JWT_ISSUER,
        'iat' => $now,
        'exp' => $now + JWT_ACCESS_TTL,
        'sub' => $userId,
        'name' => $name,
    ], JSON_THROW_ON_ERROR));

    $signature = base64UrlEncode(
        hash_hmac('sha256', "{$header}.{$payload}", JWT_SECRET, true)
    );

    return "{$header}.{$payload}.{$signature}";
}

function verifyAccessToken(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    [$headerB64, $payloadB64, $sigB64] = $parts;
    $expectedSig = base64UrlEncode(
        hash_hmac('sha256', "{$headerB64}.{$payloadB64}", JWT_SECRET, true)
    );

    if (!hash_equals($expectedSig, $sigB64)) {
        return null;
    }

    $payloadJson = base64UrlDecode($payloadB64);
    if ($payloadJson === false) {
        return null;
    }

    $payload = json_decode($payloadJson, true);
    if (!is_array($payload) || empty($payload['exp']) || empty($payload['sub'])) {
        return null;
    }

    if ((int)$payload['exp'] < time()) {
        return null;
    }

    return $payload;
}
function hashToken(string $token): string
{
    return hash('sha256', $token);
}
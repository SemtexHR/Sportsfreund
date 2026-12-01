<?php

namespace Tests;

require __DIR__ . '/../vendor/autoload.php';

use PHPUnit\Framework\TestCase;

// Hilfsklassen
class GET {
    public function __construct(
        public string $url,
        public string $token
    ){}

    public function execute(): array{
        $ch = curl_init($this->url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer " . $this->token,
            "Accept: application/json"
        ]);

        $response = curl_exec($ch);
        $curlError = curl_error($ch);

        curl_close($ch);

        // bei cURL Fehler, gib ein leeres Array zurück
        if ($curlError) {
            return [];
        }

        $data = json_decode($response, true);

        // wenn kein Array zurückkommt, gib ein leeres Array zurück
        if (!is_array($data)) {
            return [];
        }

        return $data;
    }
}

class POST {
    public function __construct(
        public string $url,
        public array $data,
        public string $token='nix'
    ){}

    public function execute(): array{
        $ch = curl_init($this->url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($this->data));

        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer " . $this->token,
            "Content-Type: application/json",
            "Accept: application/json"
        ]);

        $response = curl_exec($ch);
        $curlError = curl_error($ch);

        curl_close($ch);

        // bei cURL Fehler, gib ein leeres Array zurück
        if ($curlError) {
            return [];
        }

        $data = json_decode($response, true);

        // wenn kein Array zurückkommt, gib ein leeres Array zurück
        if (!is_array($data)) {
            return [];
        }

        return $data;
    }
}

class DEL {
    public function __construct(
        public string $url,
        public string $token
    ){}

    public function execute(): array{
        $ch = curl_init($this->url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "DELETE");

        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer " . $this->token,
            "Accept: application/json"
        ]);

        $response = curl_exec($ch);
        $curlError = curl_error($ch);

        curl_close($ch);

        // bei cURL Fehler, gib ein leeres Array zurück
        if ($curlError) {
            return [];
        }

        $data = json_decode($response, true);

        // wenn kein Array zurückkommt, gib ein leeres Array zurück
        if (!is_array($data)) {
            return [];
        }

        return $data;
    }
}

// Testcases

class ApiTests extends TestCase {

    // Anwesenheits Tests
    public function test_anwesenheiten_abfragen(): void {
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertArrayHasKey('id', $result);
        $this->assertIsInt($result['id']);

        $this->assertArrayHasKey('zeit', $result);
        $this->assertIsString($result['zeit']);

        $this->assertArrayHasKey('personen', $result);
        $this->assertIsInt($result['personen']);
    }

    public function test_anwesenheiten_austragen(): void {
        $service = new DEL('', '');
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message');
        $this->assertEquals('Anwesenheit erfolgreich ausgetragen', $result['message']);
    }

    public function test_anwesenheiten_eintragen(): void {
        $data = [];
        $service = new POST('', '', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message');
        $this->assertEquals('Anwesenheit erfolgreich eingetragen', $result['message']);
    }

    // Sportplaetze Tests
    public function test_sportplaetze_abfragen_full(): void{
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);


        foreach($result as $sportplatz){
            // Felder Prüfen
            $this->assertArrayHasKey('id', $sportplatz);
            $this->assertArrayHasKey('name', $sportplatz);
            $this->assertArrayHasKey('breitengrad', $sportplatz);
            $this->assertArrayHasKey('laengengrad', $sportplatz);
            $this->assertArrayHasKey('beschreibung', $sportplatz);

            // Datentypen prüfen
            $this->assertIsInt($sportplatz['id']);
            $this->assertIsString($sportplatz['name']);
            $this->assertIsFloat($sportplatz['breitengrad']);
            $this->assertIsFloat($sportplatz['laengengrad']);
            $this->assertIsString($sportplatz['beschreibung']);
        }
    }

    public function test_sportplaetze_abfragen_empty(): void{
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);
        $this->assertEmpty($result);
    }

    public function test_sportplaetze_registrieren(): void{
        $data = [];
        $service = new POST('', '', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Sportplatz erstellt', $result['message']);

        $this->assertArrayHasKey('data', $result);
        $result = $result['data'];

        $this->assertArrayHasKey('id', $result);
        $this->assertIsInt($result['id']);
    }

    public function test_sportplaetze_suche_full_with_distance(): void{
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);


        foreach($result as $sportplatz){
            // Felder Prüfen
            $this->assertArrayHasKey('id', $sportplatz);
            $this->assertArrayHasKey('name', $sportplatz);
            $this->assertArrayHasKey('breitengrad', $sportplatz);
            $this->assertArrayHasKey('laengengrad', $sportplatz);
            $this->assertArrayHasKey('beschreibung', $sportplatz);
            $this->assertArrayHasKey('personen', $sportplatz);
            $this->assertArrayHasKey('entfernung', $sportplatz);

            // Datentypen prüfen
            $this->assertIsInt($sportplatz['id']);
            $this->assertIsString($sportplatz['name']);
            $this->assertIsFloat($sportplatz['breitengrad']);
            $this->assertIsFloat($sportplatz['laengengrad']);
            $this->assertIsString($sportplatz['beschreibung']);
            $this->assertIsInt($sportplatz['personen']);
            $this->assertIsFloat($sportplatz['entfernung']);   
        }
    }

    public function test_sportplaetze_suche_full_without_distance(): void{
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);


        foreach($result as $sportplatz){
            // Felder Prüfen
            $this->assertArrayHasKey('id', $sportplatz);
            $this->assertArrayHasKey('name', $sportplatz);
            $this->assertArrayHasKey('breitengrad', $sportplatz);
            $this->assertArrayHasKey('laengengrad', $sportplatz);
            $this->assertArrayHasKey('beschreibung', $sportplatz);
            $this->assertArrayHasKey('personen', $sportplatz);

            // Datentypen prüfen
            $this->assertIsInt($sportplatz['id']);
            $this->assertIsString($sportplatz['name']);
            $this->assertIsFloat($sportplatz['breitengrad']);
            $this->assertIsFloat($sportplatz['laengengrad']);
            $this->assertIsString($sportplatz['beschreibung']);
            $this->assertIsInt($sportplatz['personen']);
        }
    }

    public function test_sportplaetze_suche_empty(): void{
        $service = new GET('', '');
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);
        $this->assertEmpty($result);
    }

    // User Tests
    public function test_user_login_valid(): void{
        $data = [
            'username'=> 'NeuerUser',
            'password'=> '1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436'
        ];
        $service = new POST('http://localhost/api/login', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Anmeldung erfolgreich', $result['message']);

        $this->assertArrayHasKey('data', $result);
        $result = $result['data'];

        $this->assertArrayHasKey('token', $result);
        $this->assertIsString($result['token']);
    }

    public function test_user_login_invalid(): void{
        $data = [
            'username'=> 'NeuerUser',
            'password'=> 'NeuerUserPW'
        ];
        $service = new POST('http://localhost/api/login', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('error', $result);
        $this->assertEquals('Username oder Passwort falsch', $result['error']);
    }

    public function test_user_logout(): void{
        $data = [];
        $service = new POST('http://localhost/api/logout', $data, 'c33dc36aabba2911179f054b74952e57a1aa615f1820e976e61dfc57a34550a4');
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Abmeldung erfolgreich', $result['message']);
    }

    public function test_user_password_aendern(): void{
        $data = [
            'old_password' => '55fb97acc96adbf6fd584dc6b757857c47151e81eec660e33cbb51876aa2f5cb',
            'new_password' => '15832ab457d08b0e8353f082b1253d2d2386bc9613e57cd7e85000161e8cda22'
        ];
        $service = new POST('http://localhost/api/changepw', $data,'05c02f54391412553ae9c25fc58bd8011a01587e7fc560300019dd07b7dbab5a');
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Passwort geändert', $result['message']);
    }

    public function test_user_erstellen(): void{
        $data = [
            'username' => 'NeuerUser',
            'password'=> '1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436'
        ];
        $service = new POST('http://localhost/api/user', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Nutzer erstellt', $result['message']);
    }

    public function test_user_loeschen(): void{
        $service = new DEL('http://localhost/api/user', '8fffed702e9c533f02afaa40ec78b8f930d43c58cf62af3781e5b2202b435e84');
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Nutzer gelöscht', $result['message']);
    }
}
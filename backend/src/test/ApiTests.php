<?php

namespace Tests;

require __DIR__ . '/../../vendor/autoload.php';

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
    private string $token='';
    private int $currentRandom=0;
    // Anwesenheits Tests
    /*public function test_anwesenheiten_abfragen(): void {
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
    }*/
    public function test_sportplaetze(): void{
        $this->test_user_erstellen('Test_User_Sportplatz');
        $token = $this->loginAndGetToken('Test_User_Sportplatz', '1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436');
        $this->test_sportplaetze_registrieren($token);
        $this->test_sportplaetze_abfragen_full($token);
        $this->test_sportplaetze_abfragen_empty($token);
        $this->test_sportplaetze_suche_empty($token);
        $this->test_sportplaetze_suche_full_without_distance($token);
        $this->test_sportplaetze_suche_full_with_distance($token);
        $this->test_user_loeschen($token);


    }
    // Sportplaetze Tests
    private function test_sportplaetze_abfragen_full($token): void{

        $service = new GET('http://localhost/api/sportplaetze?laengengrad=48.2246486&breitengrad=16.5014224&umkreis=10', $token);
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

    private function test_sportplaetze_abfragen_empty($token): void{
        $service = new GET('http://localhost/api/sportplaetze?laengengrad=48.2246486&breitengrad=0&umkreis=10', $token);
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);
        $this->assertEmpty($result);
    }

    private function test_sportplaetze_registrieren($token): void{
        $data = [
            'name' => 'Albershausen Sportplatz',
            'beschreibung' => 'Besta Plaz Oida',
            'breitengrad' => 48.2274749,
            'laengengrad' => 16.5170196
        ];
        $service = new POST('http://localhost/api/sportplaetze', $data, $token);
        $result = $service->execute();
        
        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Sportplatz erstellt', $result['message']);

        $this->assertArrayHasKey('data', $result);
        $result = $result['data'];

        $this->assertArrayHasKey('id', $result);
        $this->assertIsInt($result['id']);
    }

    private function test_sportplaetze_suche_full_with_distance($token): void{
        $service = new GET('http://localhost/api/sportplaetze/suche?laengengrad=48.2246486&breitengrad=16.5014224&name=Albers', $token);
        $result = $service->execute();

        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);

        var_dump($result);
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

    private function test_sportplaetze_suche_full_without_distance($token): void{
        $service = new GET('http://localhost/api/sportplaetze/suche?name=Albers', $token);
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

    private function test_sportplaetze_suche_empty($token): void{
        $service = new GET('http://localhost/api/sportplaetze/suche?name=niemandmagsport', $token);
        $result = $service->execute();

        var_dump($result);
        $this->assertIsArray($result);
        $this->assertArrayHasKey('data', $result);

        $result = $result['data'];

        $this->assertIsArray($result);
        $this->assertEmpty($result);
    }

    // User Tests
    
    public function test_user(): void{
        $this->test_user_erstellen();
        $this->test_user_login_invalid();
        $token = $this->loginAndGetToken();
        $this->test_user_password_aendern($token);
        $this->test_user_logout($token);
        $token = $this->loginAndGetToken('NeuerUser12', '15832ab457d08b0e8353f082b1253d2d2386bc9613e57cd7e85000161e8cda22');
        $this->test_user_loeschen($token);
    }
    private function test_user_erstellen($username='NeuerUser12',$pw='1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436'): void{
        $data = [
            'username' => $username,
            'password'=> $pw
        ];
        $service = new POST('http://localhost/api/user', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result,'Expected an error key, but received: ' . json_encode($result));
        $this->assertEquals('Nutzer erstellt', $result['message']);
    }

    private function test_user_login_invalid(): void{
        $data = [
            'username'=> 'NeuerUser11',
            'password'=> 'NeuerUserPW'
        ];
        $service = new POST('http://localhost/api/user/login', $data);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('error', $result,'Expected an error key, but received: ' . json_encode($result));
        $this->assertEquals('Username oder Passwort falsch', $result['error']);
        
    }

    private function test_user_password_aendern($token): void{
        $data = [
            'old_password' => '1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436',
            'new_password' => '15832ab457d08b0e8353f082b1253d2d2386bc9613e57cd7e85000161e8cda22'
        ];
        $service = new POST('http://localhost/api/user/changepw', $data, $token);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result,'Expected an error key, but received: ' . json_encode($result));
        $this->assertEquals('Passwort geändert', $result['message']);
    }


    private function test_user_logout($token): void{
        $data = [];
        $service = new POST('http://localhost/api/user/logout', $data, $token);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result,'Expected an error key, but received: ' . json_encode($result));
        $this->assertEquals('Abmeldung erfolgreich', $result['message']);
    }

    

    private function test_user_loeschen($token): void{
        $service = new DEL('http://localhost/api/user', $token);
        $result = $service->execute();

        $this->assertIsArray($result);

        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Nutzer gelöscht', $result['message']);
    }
    private function loginAndGetToken(
        string $username = 'NeuerUser12',
        string $pw = '1de6b83c8d97ee2d8eac4e4eddbb2b4639167d509baf12611a2a715705124436'
    ): string {
        $data = [
            'username' => $username,
            'password' => $pw
        ];
        $service = new POST('http://localhost/api/user/login', $data);
        $result = $service->execute();
        $this->assertIsArray($result);
        $this->assertArrayHasKey('message', $result);
        $this->assertEquals('Anmeldung erfolgreich', $result['message']);

        $this->assertArrayHasKey('data', $result);
        $result = $result['data'];

        $this->assertArrayHasKey('token', $result);
        $this->assertIsString($result['token']);
        return $result['token'];


    }
}
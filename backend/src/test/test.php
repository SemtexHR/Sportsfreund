<?php
require_once __DIR__ . "/../../tests/ApiTests.php";

$ApiTests = new ApiTests('Hey');
$ApiTests->test_user_erstellen();
$ApiTests->test_user_loeschen();
$ApiTests->test_user_password_aendern();
$ApiTests->test_user_logout();
$ApiTests->test_user_login_invalid();
$ApiTests->test_user_login_valid();

<?php
require_once __DIR__ . "/../../tests/ApiTests.php";

$ApiTests = new ApiTests();
$ApiTests->test_user_erstellen();
$ApiTests->test_user_loeschen();


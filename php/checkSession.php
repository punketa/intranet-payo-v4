<?php
// 1. Saioa hasita dagoen egiaztatu hasi aurretik
// PHP_SESSION_NONE-k esaten digu saioa gaituta dagoela baina hasi gabe
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Egiaztatu 'username' izeneko saio-aldagaia existitzen den
if (!isset($_SESSION['username'])) {
    // Saio-aldagaia ez bada existitzen
    $response["exists"] = false;
} else {
    // Saio-aldagaia existitzen bada
    $response["exists"] = true;
    
    // Saioan gordetako erabiltzaile izena erantzunera pasatu
    $response["username"] = $_SESSION['username'];

    // Saioan gordetako rola ere pasatu
    $response["role"] = $_SESSION['role'];
}

// Burualdea ezarri JSON formatuan erantzuteko
header('Content-Type: application/json; charset=utf-8');

// Erantzuna JSON formatura bihurtu eta pantailaratu
echo json_encode($response);

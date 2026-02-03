<?php
//hau searchID funtzioarako da
$servername = 'localhost';
$usernameDB = 'inadmin';
$passwordDB = 'Admin123';
$dbname = 'intranet';

// Saioa hasita dagoen egiaztatu hasi aurretik
// PHP_SESSION_NONE-k esaten digu saioa gaituta dagoela baina hasi gabe
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$param = json_decode($_POST['param']);

// Egiaztatu saioa hasita dagoen (username aldagaiak baduen baliorik)
if (isset($_SESSION['username'])) {
    
    try {
        // 1. PDO konexioa sortu
        $dsn = "mysql:host=$servername;dbname=$dbname;charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        // HEMEN ZUZENDUTA: erabiltzaile eta pasahitz zuzenak erabili
        $pdo = new PDO($dsn, $usernameDB, $passwordDB, $options);

        // 2. Kontsulta prestatu eta exekutatu
        $query = "SELECT id, username, role FROM users WHERE id= $param->id";
        $stmt = $pdo->prepare($query);
        $stmt->execute();

        // 3. Emaitza guztiak array bakarrean jaso (fetchAll)
        // Honek mysqli-ko for-loop-a ordezkatzen du modu eraginkorragoan
        $jsonArray = $stmt->fetchAll();

        // 4. Erantzuna JSON formatuan bidali
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($jsonArray);

    } catch (PDOException $e) {
        // Konexioak edo kontsultak huts eginez gero
        die("Konexioak huts egin du: " . $e->getMessage());
    }

} else {
    // Saioa hasi gabe badago edo baimenik ez badu
    header('HTTP/1.1 401 Unauthorized');
    echo json_encode(["error" => "Saioa hasi behar duzu datuak ikusteko"]);
}

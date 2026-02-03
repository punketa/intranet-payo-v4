<?php
// Jaso eta deskodifikatu parametroa (AJAX bidez POST metodoarekin bidalitakoa)
$param = json_decode($_POST['param']);

$usernameInput = $param->username; // coge el usuario metido en el form de login
$passwordInput = $param->password; //coge la contraseña metida en el form de login

// ----------------  LDAP (ACTIVE DIRECTORY) ----------------

// Reconecta cada 5 segundos (supuestamente, spoiler: no lo hace)
//ldap_set_option(NULL, LDAP_OPT_NETWORK_TIMEOUT, 5);

// Active Directory zerbitzariaren IP
$ldap_server = "ldap://192.168.1.10";

// Domeinua
$ldap_domain = "PAYO";

// Domain Name (gure kasuan payo.eus)
$base_dn = "DC=payo,DC=eus";

// ---------------- DATU BASEA ----------------
$servername = 'localhost';
$usernameDB = 'inadmin';
$passwordDB = 'Admin123';
$dbname = 'intranet';

try {

    // 1. LDAP konexioa sortu
    $ldap_conn = ldap_connect($ldap_server);
    ldap_set_option(NULL, LDAP_OPT_NETWORK_TIMEOUT, 5);
    ldap_set_option($ldap_conn, LDAP_OPT_PROTOCOL_VERSION, 3);
    ldap_set_option($ldap_conn, LDAP_OPT_REFERRALS, 0);
    
    //si no se conecta muestra el error
    if (!$ldap_conn) {
        $response['error'] = true;
        $response['errorType'] = "Ezin izan da Active Directory-ra konektatu";
        echo json_encode($response);
        exit();
    }

    // 2. Erabiltzailea autentifikatu Active Directory-n
    $user_dn_login = $ldap_domain . "\\" . $usernameInput;    // DOMEINUA\erabiltzailea formatua erabiliz

    if (@ldap_bind($ldap_conn, $user_dn_login, $passwordInput)) {

        // 3. Erabiltzailea bilatu Active Directory-n
        $filter = "(sAMAccountName=$usernameInput)"; //busca el user (chamorro.diogo)
        $search = ldap_search($ldap_conn, $base_dn, $filter);
        $info = ldap_get_entries($ldap_conn, $search);

        // Erabiltzailea ez bada aurkitzen mezu bat botatzen du
        if ($info["count"] == 0) {
            $response['error'] = true;
            $response['errorType'] = "Erabiltzailea ez da Active Directory-n aurkitu";
            echo json_encode($response);
            exit();
        }

        // 4. Erabiltzailearen DN-a hartu
        $dn = $info[0]["dn"];

        // 5. Erabiltzailearen taldeak (roles) hartu
        $groups = $info[0]["memberof"];
        
        $nombre = $info[0]["givenname"][0] ?? "";
        
        $apellido = $info[0]["sn"][0] ?? "";

        // 6. Rol-a definitu taldearen arabera
        $role = "ikaslea";

        foreach ($groups as $group) {
            if (str_contains($group, "admins")) {
                $role = "admin";
            }
            if (str_contains($group, "irakasleak")) {
                $role = "irakaslea";
            }
            if (str_contains($group, "ikasleak")) {
                $role = "ikaslea";
            }
        }


        // 7. PDO konexioa sortu (MySQL)
        $dsn = "mysql:host=$servername;dbname=$dbname;charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Erroreak kudeatzeko salbuespenak erabili
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // Emaitzak array asoziatibo gisa jaso
            PDO::ATTR_EMULATE_PREPARES   => false,                  // Segurtasun handiagoa lortzeko "prepares" errealak erabili
        ];

        $pdo = new PDO($dsn, $usernameDB, $passwordDB, $options);

        // 8. Erabiltzailea existitzen den egiaztatu datu-basean
        $query = 'SELECT * FROM users WHERE username = :user';
        $stmt = $pdo->prepare($query);

        $stmt->execute([
            'user' => $usernameInput
        ]);

        $user = $stmt->fetch();

        // 9. Ez badago, sortu erabiltzailea datu-basean
        if (!$user) {

            $passwordHash = password_hash($passwordInput, PASSWORD_DEFAULT); //con hash

            $insert = $pdo->prepare("
                INSERT INTO users (username, nombre, apellido, role, dn, password)
                VALUES (:username, :nombre, :apellido, :role, :dn, :password)
            ");

            $insert->execute([
                'username' => $usernameInput,
                'nombre' => $nombre,
                'apellido' => $apellido,
                'role' => $role,
                'dn' => $dn,
                'password' => $passwordHash
            ]);
        }
        

        // 10. Saioa hasi eta saio-aldagaia sortu
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        $_SESSION['username'] = $usernameInput; //al usuario d la sesion le da el usuario q se mete en la base  de datos
        $_SESSION['role'] = $role; //al usuario d la sesion le da el rol q se mete en la base  de datos

        // Erabiltzailea aurkitu bada, errorea faltsua da (dena ondo)
        $response['error'] = false;

    } else {
        // Erabiltzailea edo pasahitza okerrak dira (Active Directory)
        $response['error'] = true;
        $response['errorType'] = "Erabiltzailea/Pasahitza okerra da (Active Directory)";
    }

} catch (Exception $e) {
    // Errore orokorra
    $response['error'] = true;
    $response['errorType'] = "Errorea: " . $e->getMessage();
}

// 11. Erantzuna bidali JSON formatuan
header('Content-Type: application/json; charset=utf-8');
echo json_encode($response);

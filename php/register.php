<?php
// ================= LDAP TLS =================
// para q se puedan meter usuarios al AD usa SSL tuve q hacer un certificado en el windows server q lo autorize y 
// pasarseloo al server q tiene el intranet, y aqui la ruta para q vea el certificado mas rapido
putenv('LDAPTLS_CACERT=/usr/local/share/ca-certificates/payo-ca.crt');
putenv('LDAPTLS_REQCERT=allow');

// Jaso eta deskodifikatu parametroa (AJAX bidez POST metodoarekin bidalitakoa)
$param = json_decode($_POST['param']);

// Datu guztiak ez badira betetzen
if (empty($param->nombre) || empty($param->apellido) || empty($param->password) || empty($param->role)) {
    $response['error'] = true;
    $response['errorType'] = "Bete eremu guztiak!";
    echo json_encode($response);
    exit();
}

// ----------------  LDAPS (ACTIVE DIRECTORY) ----------------
$ldap_server = "ldaps://192.168.1.10:636";
$base_dn = "DC=payo,DC=eus";

// Usuario con permisos para crear usuarios (use el mio y le tuve q cambiar la contraseña, Administrador no dejaba por que la contraseña era Admin123)
$ldap_admin_user = "PAYO\\chamorro.diogo";
$ldap_admin_pass = "Rokurokuy3y_";

// ---------------- DATU BASEA ----------------
$servername = 'localhost';
$usernameDB = 'inadmin';
$passwordDB = 'Admin123';
$dbname = 'intranet';

// Recoger datos del formulario
$nombre = ucfirst(strtolower(trim($param->nombre)));
$apellido = strtolower(trim($param->apellido));
$passwordInput = $param->password;
$role = strtolower($param->role);

// Generar username automaticamente: apellido.nombre
$usernameInput = $apellido . "." . strtolower($nombre);

// Hash de la contraseña para la base de datos
$passwordHash = password_hash($passwordInput, PASSWORD_DEFAULT);

// ---------------- SELECCION DE OU Y GRUPO SEGUN ROL ----------------
// rolaren arabera leku batean edo bestean gordeko da AD barruan
if ($role == "admin") {
    $ou = "OU=admins,OU=uni-payo,DC=payo,DC=eus";
    $group_dn = "CN=admins,OU=admins,OU=uni-payo,DC=payo,DC=eus";
}
else if ($role == "irakaslea") {
    $ou = "OU=irakasleak,OU=uni-payo,DC=payo,DC=eus";
    $group_dn = "CN=irakasleak,OU=irakasleak,OU=uni-payo,DC=payo,DC=eus";
}
else if ($role == "ikaslea") {
    $ou = "OU=ikasleak,OU=uni-payo,DC=payo,DC=eus";
    $group_dn = "CN=ikasleak,OU=ikasleak,OU=uni-payo,DC=payo,DC=eus";
}
else {
    $response['error'] = true;
    $response['errorType'] = "Ez da ezagutzen rola: $role";
    echo json_encode($response);
    exit();
}

// ----------------  LDAP (ACTIVE DIRECTORY) ----------------
$ldap_conn = ldap_connect($ldap_server);
ldap_set_option($ldap_conn, LDAP_OPT_PROTOCOL_VERSION, 3);
ldap_set_option($ldap_conn, LDAP_OPT_REFERRALS, 0);
ldap_set_option($ldap_conn, LDAP_OPT_NETWORK_TIMEOUT, 5);

if (!ldap_bind($ldap_conn, $ldap_admin_user, $ldap_admin_pass)) {
    $response['error'] = true;
    $response['errorType'] = "LDAP BIND ERROR: " . ldap_error($ldap_conn);
    echo json_encode($response);
    exit();
}

// ---------------- COMPROBAR SI EL USUARIO YA EXISTE ----------------
$filter = "(sAMAccountName=$usernameInput)";
$search = ldap_search($ldap_conn, $base_dn, $filter);
$info = ldap_get_entries($ldap_conn, $search);

if ($info["count"] > 0) {
    $response['error'] = true;
    $response['errorType'] = "Erabiltzailea existitzen da: $usernameInput";
    echo json_encode($response);
    exit();
}

// ---------------- CREAR USUARIO EN AD ----------------
$cn = "$nombre $apellido"; // guarda el nombre y apellido
$dn = "CN=$cn,$ou"; // guarda su ruta

$entry = [];
$entry["cn"] = $cn;
$entry["givenName"] = $nombre;
$entry["sn"] = $apellido;
$entry["displayName"] = $cn;
$entry["sAMAccountName"] = $usernameInput;
$entry["userPrincipalName"] = "$usernameInput@payo.eus"; //user (chamorro.diogo@payo.eus)
$entry["objectClass"] = ["top", "person", "organizationalPerson", "user"];

// Password debe ir en UTF-16LE
$entry["unicodePwd"] = iconv("UTF-8","UTF-16LE","\"$passwordInput\"");
$entry["userAccountControl"] = 512; // aktiba el user en el AD

if (!ldap_add($ldap_conn, $dn, $entry)) {
    $response['error'] = true;
    //suele ser estricto con las pasahitzas es un pesao (8 digitos, 1 simbolo, 1 mayuscula y minusula y 1 numero minimo)
    $response['errorType'] = "Pasahitza ez du domeinuaren politikak betetzen. LDAP ERROR: " . ldap_error($ldap_conn);
    echo json_encode($response);
    exit();
}

// ---------------- AÑADIR A GRUPO ----------------
ldap_mod_add($ldap_conn, $group_dn, [
    "member" => $dn
]);

// ---------------- GUARDAR EN BD ----------------
try {
    $dsn = "mysql:host=$servername;dbname=$dbname;charset=utf8mb4";
    $pdo = new PDO($dsn, $usernameDB, $passwordDB);

    $stmt = $pdo->prepare("
        INSERT INTO users (username, nombre, apellido, role, dn, password)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $usernameInput,
        $nombre,
        $apellido,
        $role,
        $dn,
        $passwordHash
    ]);

} catch (PDOException $e) {
    $response['error'] = true;
    $response['errorType'] = "Errorea BD-n: " . $e->getMessage();
    echo json_encode($response);
    exit();
}

// ---------------- SESION ----------------
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$_SESSION['username'] = $usernameInput;
$_SESSION['role'] = $role;

$response['error'] = false;
header('Content-Type: application/json; charset=utf-8');
echo json_encode($response);

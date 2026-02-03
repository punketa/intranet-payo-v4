<?php
// Saioa hasita dagoen egiaztatu hasi aurretik
// PHP_SESSION_NONE-k esaten digu saioa gaituta dagoela baina hasi gabe
if (session_status() === PHP_SESSION_NONE) {
    session_start();
    session_destroy();
}

?>
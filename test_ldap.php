<?php
//este es para hacer pruebas, q a veces va ultra mega hiper lento y tarda un monton en conectar con el server (seguramente sea mala mia)
putenv('LDAPTLS_CACERT=/usr/local/share/ca-certificates/payo-ca.crt');
putenv('LDAPTLS_REQCERT=allow');
ldap_set_option(NULL, LDAP_OPT_NETWORK_TIMEOUT, 5);
$ldap = ldap_connect("ldaps://192.168.1.10:636");
ldap_set_option($ldap, LDAP_OPT_PROTOCOL_VERSION, 3);
ldap_set_option($ldap, LDAP_OPT_REFERRALS, 0);

$user = "PAYO\\chamorro.diogo";
$pass = "Rokurokuy3y_";

if (ldap_bind($ldap, $user, $pass)) {
    echo "BIND OK";
} else {
    echo "ERROR: " . ldap_error($ldap);
}

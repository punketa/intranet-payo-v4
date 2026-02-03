//-----------------------------------------------------------
/*SAIOAREN PERSISTENTZIA*/
//-----------------------------------------------------------

document.addEventListener("DOMContentLoaded", function(event) {
    /*
      Orria kargatu bezain laster, zerbitzariari galdetzen zaio saio irekirik dagoen.
      Saioa existitzen ez bada, login formularioa kargatzen du 'loadLoginForm' erabiliz.
      Saioa existitzen bada, ongietorri orria kargatzen du 'loadHomePage' erabiliz.
    */
    checkSession();
})

function checkSession() {
    $.ajax({
        url: "./php/checkSession.php",
        type: "POST",
        dataType: 'json',
        success: function(response) {
            if (response.exists === false) { // saio irekirik ez badago
                loadLoginForm(); // formularioa kargatu
            } else { // saioa irekita badago
                loadHomePage(response); // orri nagusia kargatu
            }
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//-----------------------------------------------------------
/*LOGIN ORRIA ETA FORMULARIOA*/
//-----------------------------------------------------------

function loadLoginForm() {
    // Login formulario bat sortu eta index.html orrian jartzen du
    var myHtml = "<div class='login-page'>";

    myHtml += "<div class='card'>";
    myHtml +="<img src='img/payologo.png' class='logo' alt='UniPayo Logo'>"
    myHtml += "<form>";
    myHtml += " <h2 class='title'>Saioa Hasi: </h2>";
    myHtml += "<input type='text' id='inUsername' class='input' required placeholder='Erabiltzailea'>";
    myHtml += "<input type='password' id='inPassword' class='input' required placeholder='Pasahitza'>";
    myHtml += "<button type='button' id='btnLogin' class='btn'>Saioa Hasi</button> <button type='button' id='btnRegistratu' class='btn'>Erregistratu</button>";
    myHtml += "</form>";
    myHtml += "</div>";
    myHtml += "</div>";
    
    // kode hau webgunean txertatu
    document.getElementById('divMain').innerHTML = myHtml;
    
    document.getElementById('btnLogin').addEventListener("click", validar); // saioa hasi botoirentzako event listener-a gehitu (lo manda a la funcion de validar)
    document.getElementById('btnRegistratu').addEventListener("click", LoadRegisterPage); // erregistratzeko botoirentzako event listener-a gehitu (lo manda a la page de register)
}


//---------------------------------------------------
/*ROLAREN ARABERA ORRI DESBERDINAK ERAKUTSI*/
//---------------------------------------------------

function loadHomePage(session) {

    if (session.role === "admin") { //admin bada pues admin orria
        loadAdminPage(session);
    }
    else if (session.role === "irakaslea") { //irakaslea bada pues irakasle orria
        loadirakasPage(session);
    }
    else if (session.role === "ikaslea") { //ikasle bada pues ikasle orria
        loadikasPage(session);
    }
    else {
        alert("Ez da ezagutzen rola: " + session.role);
    }

}


//---------------------------------------------------
/*ADMIN ROLANTZAKO ORRIA*/
//---------------------------------------------------

function loadAdminPage(session) {
    /* Funtzio honek orri nagusia muntatzen du saioa hasita badugu.
       Zerbitzariari erabiltzaile zerrenda eskatzen dio AJAX bidez
       eta bootstrap-eko 'stripped' estiloko taula batean erakusten du.
       Saioa amaitzeko botoi bat duen goiburu moduko bat ere sortzen du.
    */

    //hau erabiltzailea izena eta abizena bitartez jartzeko (en vez de chamorro.diogo lo separa en nombre: Diogo y apellido: Chamorro)   
    let nombreCompleto = session.username;

    if (session.username.includes(".")) {
        let parts = session.username.split(".");
        let apellido = parts[0];
        let nombre = parts[1];

        apellido = apellido.charAt(0).toUpperCase() + apellido.slice(1);
        nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);

        nombreCompleto = nombre + " " + apellido;
    }

    // Erabiltzailearentzako kutxa sortzen du (saioren erabiltzailearen izena, avatar...)
    var myHtml = "";
    
    myHtml += "<div class='header'>";

    myHtml += "<div class='user-box'>";
     myHtml += "<div class='avatar'><img src='img/admin.jpg' alt='avatar'>";
    myHtml += "</div>";
    myHtml += "<div class='agurra'>Kaixo, Admin: <b>" + nombreCompleto + "</b> ! !🔥</div>";

    // hau chat gpt-tik atera dut, data irakusten du, orria betetzeko jarri dut bestela hutsiegi ikusten zen
    var hoy = new Date();

    var fecha =
        String(hoy.getDate()).padStart(2, '0') + "/" +
        String(hoy.getMonth() + 1).padStart(2, '0') + "/" +
        hoy.getFullYear();

    myHtml += "<div class='date-box'>" + fecha + "</div>";

    //saioa izteko botoia da
    myHtml += "<button id='btnLogout' class='logout'>Itxi saioa</button>";
    myHtml += "</div>";

    // kode hau webgunean txertatu
    document.getElementById('divMain').innerHTML = myHtml;
    
    // Datuak php-tik eta datu basetik jasotzeko:
    $.ajax({
        url: "./php/getUsers.php",
        type: "POST",
        dataType: 'json',
        success: function(response) {
            
            // Adminaren orriko elementuak (creo q deberia ponerlo arriba ns xk lo puse aqui)
            var myHtml = "<div class='login-page'>";

            myHtml += "<div class='card'>";
            myHtml += "<b><p>- - - - - ZERBITZUAK - - - - -</p></b>";
            myHtml += "<a href='https://uni.payo.eus'><button type='button'  class='btn'>🌐 Web Orria</button></a>";
            myHtml += "<a href='https://jitsi.payo.eus'><button type='button'  class='btn'>🖥️ Jitsi</button></a>";
            myHtml += "<a href='https://zimbra.payo.eus'><button type='button'  class='btn'>📧 Email</button></a>";
            myHtml += "<a href='http://emby.payo.eus:8096'><button type='button'  class='btn'>📁 Emby</button></a>";
            myHtml += "<b><p>- - - - - ADMIN - - - - -</p></b>";
            myHtml += "<a href='https://glpi.payo.eus'><button type='button'  class='btn'>🔧 GLPI</button></a>";
            myHtml += "<a href='http://192.168.1.1'><button type='button'  class='btn'>⚙️ PFsense 1</button></a>";
            myHtml += "<a href='http://192.168.10.1'><button type='button'  class='btn'>🛠️ PFsense 2</button></a>"
            myHtml += "<a href='https://webmin.payo.eus'><button type='button'  class='btn'>🧰 Webmin</button></a>";
            myHtml += "<b><p>- - - - - HACKING - - - - -</p></b>";
            myHtml += "<form>";
            myHtml += " <h3 class='title'>Aurkitu erabiltzailea: </h3>";
            myHtml += "<input type='text' id='inUserIdSearch' class='input' required placeholder='id'>";
            myHtml += "<button type='button' id='btnSearch' class='btn'>Aurkitu</button>";
            myHtml += "<div id='idContainerSearchId' class='userss'></div>";
            myHtml += "</form>";
            myHtml += "</div>";
            myHtml += "</div>";
            
            //erabiltzaileen taula
            myHtml += "<div class='content'>"
            myHtml += "<div class='users-table'>";
            myHtml += "<h3 class='title'>Erabiltzaileak:</h3>";
            myHtml += "<table class='table table-striped'>"; 
            myHtml += "<tr><th>ID</th><th>Erabiltzailea</th><th>Rola</th><th>Helbidea</th><th>Data</th><th>Pasahitza</th>";
            
            // Orain datu-baseko erabiltzaile zerrenda kargatuko da:
            for (var i = 0; i < response.length; i++) {
                myHtml += "<tr><td>" + response[i].id + "</td><td>" + response[i].username + "</td><td>" + response[i].role + "</td><td>" + response[i].dn + "</td><td>" + response[i].created_at + "</td><td>" + response[i].password + "</td></tr>";
            }

            myHtml += "</table></div>";
            myHtml += "</div>";

            // kode hau webgunean txertatu
            document.getElementById('divMain').innerHTML += myHtml;
            
            document.getElementById('btnLogout').addEventListener('click', logout); // saioa ixteko botoiari funtzionaltasuna eman
            document.getElementById('btnSearch').addEventListener('click', searchId);  // botoia sakatzean, searchId funtzioa exekutatzeko esaten diogu (hacking atalarentzako)
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//---------------------------------------------------
/*IRAKASLE ROLANTZAKO ORRIA*/
//---------------------------------------------------

function loadirakasPage(session) {
    /* Funtzio honek orri nagusia muntatzen du saioa hasita badugu.
       Zerbitzariari erabiltzaile zerrenda eskatzen dio AJAX bidez
       eta bootstrap-eko 'stripped' estiloko taula batean erakusten du.
       Saioa amaitzeko botoi bat duen goiburu moduko bat ere sortzen du.
    */

    //hau erabiltzailea izena eta abizena bitartez jartzeko (en vez de chamorro.diogo lo separa en nombre: Diogo y apellido: Chamorro)  
    let nombreCompleto = session.username;

    if (session.username.includes(".")) {
        let parts = session.username.split(".");
        let apellido = parts[0];
        let nombre = parts[1];

        apellido = apellido.charAt(0).toUpperCase() + apellido.slice(1);
        nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);

        nombreCompleto = nombre + " " + apellido;
    }
    
    // Erabiltzailearentzako kutxa sortzen du (saioren erabiltzailearen izena, avatar...)
    var myHtml = "";
    
    myHtml += "<div class='header'>";

    myHtml += "<div class='user-box'>";
    myHtml += "<div class='avatar'><img src='img/irakaslea.jpg' alt='avatar'>";
    myHtml += "</div>";
    myHtml += "<div class='agurra'>Kaixo, Irakasle: <b>" + nombreCompleto + "</b> ! !🔥</div>";

    // hau chat gpt-tik atera dut, data irakusten du, orria betetzeko jarri dut bestela hutsiegi ikusten zen
    var hoy = new Date();
        
    var fecha =
        String(hoy.getDate()).padStart(2, '0') + "/" +
        String(hoy.getMonth() + 1).padStart(2, '0') + "/" +
        hoy.getFullYear();

    myHtml += "<div class='date-box'>" + fecha + "</div>";

        
    myHtml += "<button id='btnLogout' class='logout'>Itxi saioa</button>"; //saioa izteko botoia da
    myHtml += "</div>";

    
    // kode hau webgunean txertatu
    document.getElementById('divMain').innerHTML = myHtml;
    
    // Datuak php-tik eta datu basetik jasotzeko:
    $.ajax({
        url: "./php/getUsers.php",
        type: "POST",
        dataType: 'json',
        success: function(response) {

            // Irakaslearen orriko elementuak (creo q deberia ponerlo arriba ns xk lo puse aqui)
            var myHtml = "<div class='login-page'>";

            myHtml += "<div class='card'>";
            myHtml += "<b><p>- - - - - ZERBITZUAK - - - - -</p></b>";
            myHtml += "<a href='https://uni.payo.eus'><button type='button'  class='btn'>🌐 Web Orria</button></a>";
            myHtml += "<a href='https://jitsi.payo.eus'><button type='button'  class='btn'>🖥️ Jitsi</button></a>";
            myHtml += "<a href='https://zimbra.payo.eus'><button type='button'  class='btn'>📧 Email</button></a>";
            myHtml += "<a href='http://emby.payo.eus:8096'><button type='button'  class='btn'>📁 Emby</button></a>";
            myHtml += "<b><p>- - - - - DOKUMENTUAK - - - - -</p></b>";
            myHtml += "<a href='https://drive.google.com/file/d/1gIUz4is5KTiWreYuiaxabtXaXe24GEOK/view?usp=sharing'><button type='button'  class='btn'>📄 LOPD</button></a>";
            myHtml += "<a href='https://docs.google.com/document/d/1OPkIuRlaudQRtpPJo6m09oOvSq1sBi4s/edit?usp=sharing&ouid=102424984956665303722&rtpof=true&sd=true'><button type='button'  class='btn'>📄 Kontingentzia-Plana</button></a>";
            myHtml += "<a href='https://drive.google.com/file/d/1BKek_SRCEtCmvb499pZ3lmxYO5d3MxET/view?usp=sharing'><button type='button'  class='btn'>📄 Jasangarritasun-Plana</button></a>";
            myHtml += "</div>";
            myHtml += "</div>";

            //ikasleen taula
            myHtml += "<div class='content'>"
            myHtml += "<div class='users-table'>";
            myHtml += "<h3 class='title'>Erabiltzaileak:</h3>";
            myHtml += "<table class='table table-striped'>"; 
            myHtml += "<tr><th>ID</th><th>Erabiltzailea</th><th>Rola</th><th>Helbidea</th><th>Data</th>";
            
            // Orain datu-baseko erabiltzaile zerrenda kargatuko da:
            for (var i = 0; i < response.length; i++) {
                //irakasleak solo pueden ver a los ikasles y no pueden ver su contraseña
                if(response[i].role=='ikaslea'){
                myHtml += "<tr><td>" + response[i].id + "</td><td>" + response[i].username + "</td><td>" + response[i].role + "</td><td>" + response[i].dn + "</td><td>" + response[i].created_at + "</td></tr>";
                }
            }

            myHtml += "</table></div>";
            myHtml += "</div>";
            
            // kode hau webgunean txertatu
            document.getElementById('divMain').innerHTML += myHtml;
            
            document.getElementById('btnLogout').addEventListener('click', logout); // saioa ixteko botoiari funtzionaltasuna eman
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//---------------------------------------------------
/*IKASLEA ROLANTZAKO ORRIA*/
//---------------------------------------------------

function loadikasPage(session) {
    /* Funtzio honek orri nagusia muntatzen du saioa hasita badugu.
       Zerbitzariari erabiltzaile zerrenda eskatzen dio AJAX bidez
       eta bootstrap-eko 'stripped' estiloko taula batean erakusten du.
       Saioa amaitzeko botoi bat duen goiburu moduko bat ere sortzen du.
    */

    //hau erabiltzailea izena eta abizena bitartez jartzeko (en vez de chamorro.diogo lo separa en nombre: Diogo y apellido: Chamorro)   
    let nombreCompleto = session.username;

    if (session.username.includes(".")) {
        let parts = session.username.split(".");
        let apellido = parts[0];
        let nombre = parts[1];

        apellido = apellido.charAt(0).toUpperCase() + apellido.slice(1);
        nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);

        nombreCompleto = nombre + " " + apellido;
    }
    
    // Erabiltzailearentzako kutxa sortzen du (saioren erabiltzailearen izena, avatar...)
    var myHtml = "";
    
    myHtml += "<div class='header'>";

        myHtml += "<div class='user-box'>";
        myHtml += "<div class='avatar'><img src='img/ikaslea.jpg' alt='avatar'>";
        myHtml += "</div>";
        myHtml += "<div class='agurra'>Kaixo, Ikasle: <b>" + nombreCompleto + "</b> ! !🔥</div>";

    // hau chat gpt-tik atera dut, data irakusten du, orria betetzeko jarri dut bestela hutsiegi ikusten zen
    var hoy = new Date();

    var fecha =
        String(hoy.getDate()).padStart(2, '0') + "/" +
        String(hoy.getMonth() + 1).padStart(2, '0') + "/" +
        hoy.getFullYear();

    myHtml += "<div class='date-box'>" + fecha + "</div>";

    myHtml += "<button id='btnLogout' class='logout'>Itxi saioa</button>"; //saioa izteko botoia da

    myHtml += "</div>";

    
    // kode hau webgunean txertatu
    document.getElementById('divMain').innerHTML = myHtml;
    
    // Datuak php-tik eta datu basetik jasotzeko:
    $.ajax({
        url: "./php/getUsers.php",
        type: "POST",
        dataType: 'json',
        success: function(response) {

            // Ikaslearen orriko elementuak (creo q deberia ponerlo arriba ns xk lo puse aqui)
            var myHtml = "<div class='login-page'>";

            myHtml += "<div class='card'>";
            myHtml += "<b><p>- - - - - ZERBITZUAK - - - - -</p></b>";
            myHtml += "<a href='https://uni.payo.eus'><button type='button'  class='btn'>🌐 Web Orria</button></a>";
            myHtml += "<a href='https://jitsi.payo.eus'><button type='button'  class='btn'>🖥️ Jitsi</button></a>";
            myHtml += "<a href='https://zimbra.payo.eus'><button type='button'  class='btn'>📧 Email</button></a>";
            myHtml += "<a href='http://emby.payo.eus:8096'><button type='button'  class='btn'>📁 Emby</button></a>";
            myHtml += "<b><p>- - - - - DOKUMENTUAK - - - - -</p></b>";
            myHtml += "<a href='https://drive.google.com/file/d/1gIUz4is5KTiWreYuiaxabtXaXe24GEOK/view?usp=sharing'><button type='button'  class='btn'>📄 LOPD</button></a>";
            myHtml += "<a href='https://docs.google.com/document/d/1OPkIuRlaudQRtpPJo6m09oOvSq1sBi4s/edit?usp=sharing&ouid=102424984956665303722&rtpof=true&sd=true'><button type='button'  class='btn'>📄 Kontingentzia-Plana</button></a>";
            myHtml += "<a href='https://drive.google.com/file/d/1BKek_SRCEtCmvb499pZ3lmxYO5d3MxET/view?usp=sharing'><button type='button'  class='btn'>📄 Jasangarritasun-Plana</button></a>";
            myHtml += "</div>";
            myHtml += "</div>";
            
             // kode hau webgunean txertatu
            document.getElementById('divMain').innerHTML += myHtml;
            
            document.getElementById('btnLogout').addEventListener('click', logout); // saioa ixteko botoiari funtzionaltasuna eman
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}

//---------------------------------------------------
/*REGISTER ORRIA ETA FORMULARIOA*/
//---------------------------------------------------

function LoadRegisterPage() {
    
    // Register formulario bat sortu eta index.html orrian jartzen du
    var myHtml = "<div class='login-page'>";

    myHtml += "<div class='card'>";
    myHtml += "<img src='img/payologo.png' class='logo' alt='UniPayo Logo'>";
    myHtml += "<form>";
    myHtml += "<h2 class='title'>Erregistratu:</h2>";

    myHtml += "<input type='text' id='inNombre' class='input' required placeholder='Izena'>";
    myHtml += "<input type='text' id='inApellido' class='input' required placeholder='Abizena'>";
    myHtml += "<input type='password' id='inPassword' class='input' required placeholder='Pasahitza'>";
    myHtml += "<input type='password' id='inPassword2' class='input' required placeholder='Berridatzi Pasahitza'>";


    // Rol-a aukeratzeko select bat
    myHtml += "<select id='inRole' class='input'>";
    myHtml += "<option value='ikaslea'>Ikaslea</option>";
    myHtml += "<option value='irakaslea'>Irakaslea</option>";
    myHtml += "<option value='admin'>Admin</option>";
    myHtml += "</select>";

    myHtml += "<button type='button' id='btnRegister' class='btn'>Erregistratu</button> "; 
    myHtml += "<button type='button' id='btnLogin' class='btn'>Kontua Daukat</button>";  

    myHtml += "</form>";
    myHtml += "</div>";
    myHtml += "</div>";

    // kode hau webgunean txertatu
    document.getElementById('divMain').innerHTML = myHtml;

    document.getElementById('btnRegister').addEventListener("click", Register); // erregistratu botoirentzako event listener-a gehitu (lo manda a la funcion de register)
    document.getElementById('btnLogin').addEventListener("click", loadLoginForm); // kontua daukat botoirentzako event listener-a gehitu (lo manda a la pagina de login)
}


//---------------------------------------------------
/*LOGOUT*/
//---------------------------------------------------

function logout() {
    $.ajax({
        url: "./php/logout.php",
        success: function() {
            // saioaren egiaztapena exekutatzen da
            // /logout.php-k saio-aldagaia ezabatu duenez, login formularioa kargatuko da
            checkSession(); 
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//---------------------------------------------------
/*LOGINA EGIAZTATZEKO*/
//---------------------------------------------------

function validar() {
    // Formularioaren datuak jaso
    var loginData = {
        'username': document.getElementById('inUsername').value,
        'password': document.getElementById('inPassword').value
    }

    // Datuak betetzeko bai ala bai
    if (loginData.username === ""|| loginData.password === "") {
        alert("Mesedez, bete eremuak!");
        return;
    }

    $.ajax({
        url: "./php/login.php",
        type: "POST",
        data: { param: JSON.stringify(loginData) },
        dataType: 'json',
        success: function(response) {
            if (response.error === true) {
                // Errore mota erakutsi (adibidez: erabiltzaile okerra)
                alert(response.errorType);
            } else {
                // Login-a ondo badoa, saioa egiaztatu orri nagusia kargatzeko
                checkSession();
            }
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//---------------------------------------------------
/*REGISTER*/
//---------------------------------------------------

function Register() {
    // Formularioaren datuak jaso
    var loginData = {
        'nombre': document.getElementById('inNombre').value.trim(),
        'apellido': document.getElementById('inApellido').value.trim(),
        'password': document.getElementById('inPassword').value.trim(),
        'password2': document.getElementById('inPassword2').value.trim(),
        'role': document.getElementById('inRole').value
    };

    // Datuak betetzeko bai ala bai// Datuak betetzeko bai ala bai
    if (loginData.nombre === "" || loginData.apellido === "" || loginData.password === "") {
        alert("Mesedez, bete eremu guztiak!");
        return;
    }

    // Password balidazioak (para q sea como el Active Directory)
    if (loginData.password.length < 8) {
        alert("Gutxienez 8 karaktere izan behar ditu.");
        return;
    }
    else if (!/^[A-Z]/.test(loginData.password)) {
        alert("Kapitala-rekin hasi behar da.");
        return;
    }
    else if (!/\d/.test(loginData.password)) {
        alert("Zenbaki bat izan behar du.");
        return;
    }
    else if (!/[^A-Za-z0-9]/.test(loginData.password)) {
        alert("Simbolo bat izan behar du.");
        return;
    }
    // Password balidazioak (para q sea igual)
    if (loginData.password != loginData.password2) {
        alert("Pasahitzak berdinak izan behar dira!");
        return;
    }

    // manda al php y el php lo mete en la base de datos y en ACTIVE DIRECTORY
    $.ajax({
        url: "./php/register.php",
        type: "POST",
        data: { param: JSON.stringify(loginData) },
        dataType: 'json',
        success: function(response) {
            if (response.error === true) {
                alert(response.errorType); //si hay error lo muestra
            } else {
                checkSession(); //si no hay inicia la sesion
            }
        },
        error: function(xhr) {
            alert("AJAX errore bat gertatu da: " + xhr.status + " " + xhr.statusText);
        }
    });
}


//------------------------------------------------------------------------------------------------------------------------------
/*HACKING*/
//------------------------------------------------------------------------------------------------------------------------------

//---------------------------------------------------
/*Search ID*/
//---------------------------------------------------
//
function searchId() {
    // Erabiltzaileak aurkitu nahi duen id-a jasotzen duen input-a irakurri
    var idValue = document.getElementById('inUserIdSearch').value;

    //si no pone nada le pide q ponga algo
    if (idValue === "") {
        alert("Mesedez, ezarri id-a!");
        return;
    }

    // JSON bezala enpaketatu irakurritakoa
    var paramData = {
        'id': idValue
    };

    // Paketea bidali eta erantzun bat jaso
    $.ajax({
        url: "./php/index.php",
        type: 'POST',   //  Datuak POST bidez bidaltzen dira.
        dataType: 'json',
        data: { param: JSON.stringify(paramData) },   // enpaketatutako bidaltzeko string bezala egin behar da. Parametroari param deitzen dotzagu
        success: function (response) {
            console.log(response);
            document.getElementById('idContainerSearchId').innerHTML = "<ul id='idCustomerInfo'></ul>";
            for (var i = 0; i < response.length; i++) {
                document.getElementById('idCustomerInfo').innerHTML +=
                    "<li>" +
                    "<b>ID: </b>" + response[i].id + "<br>" +
                    "<b>Erabiltzailea: </b>" + response[i].username + "<br>" +
                    "<b>Rola: </b>" + response[i].role + "<br>" +                
                    "</li><br>";
            }
        },
        error: function (xhr) {
            alert("An AJAX error occured: " + xhr.status + " " + xhr.statusText);
        }
    });
}

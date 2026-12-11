function abrirMenu(abrir) {
    document.body.classList.toggle("menu-open", abrir);

    var boton = document.querySelector("[data-toggle-menu]");
    var fondo = document.querySelector("[data-close-menu]");

    if (boton != null) {
        boton.setAttribute("aria-expanded", String(abrir));
    }

    if (fondo != null) {
        fondo.hidden = !abrir;
    }
}

var botonMenu = document.querySelector("[data-toggle-menu]");

if (botonMenu != null) {
    botonMenu.onclick = function () {
        abrirMenu(!document.body.classList.contains("menu-open"));
    };
}

var fondoMenu = document.querySelector("[data-close-menu]");

if (fondoMenu != null) {
    fondoMenu.onclick = function () {
        abrirMenu(false);
    };
}

document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
        abrirMenu(false);
    }
});

var botonAviso = document.querySelector("#app-toast button");

if (botonAviso != null) {
    botonAviso.onclick = function () {
        document.getElementById("app-toast").hidden = true;
    };
}

var botonesImprimir = document.querySelectorAll("[data-print]");

for (var i = 0; i < botonesImprimir.length; i++) {
    botonesImprimir[i].onclick = function () {
        window.print();
    };
}

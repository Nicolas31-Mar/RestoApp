// Demostración para clase. Más adelante los datos vendrán de Java y MySQL.
// Se conserva el formato de los datos guardados para no perder la demo anterior.

var paginaActual = document.body.getAttribute("data-page");
var seccionActual = document.body.getAttribute("data-section") || "";
var rutaProyecto = document.body.getAttribute("data-context") || "";
var claveDatos = "restaurApp.demo.v1";
var datos = cargarDatos();
var platos = datos.dishes;
var mesas = datos.tables;
var usuarios = datos.users;
var pedidos = datos.orders;
var temporizadorAviso;

// FUNCIONES COMPARTIDAS

function completarNumero(numero, cantidad) {
    var texto = String(numero);
    while (texto.length < cantidad) {
        texto = "0" + texto;
    }
    return texto;
}

function fechaHoy() {
    var fecha = new Date();
    return fecha.getFullYear() + "-" + completarNumero(fecha.getMonth() + 1, 2)
        + "-" + completarNumero(fecha.getDate(), 2);
}

function fechaHoraActual() {
    var fecha = new Date();
    return fechaHoy() + "T" + completarNumero(fecha.getHours(), 2) + ":"
        + completarNumero(fecha.getMinutes(), 2) + ":" + completarNumero(fecha.getSeconds(), 2);
}

function formatoFecha(valor) {
    if (!valor) {
        return "—";
    }
    return new Date(valor).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"});
}

// Los importes se guardan en céntimos: 2800 representa S/ 28.00.
function formatoSoles(centimos) {
    return "S/ " + (Number(centimos) / 100).toFixed(2);
}

function codigoPedido(pedido) {
    return "#" + completarNumero(pedido.id, 4);
}

function calcularTotal(pedido) {
    var total = 0;
    for (var i = 0; i < pedido.items.length; i++) {
        total = total + pedido.items[i].quantity * pedido.items[i].unitPriceCents;
    }
    return total;
}

function buscarPorId(lista, id) {
    for (var i = 0; i < lista.length; i++) {
        if (String(lista[i].id) === String(id)) {
            return lista[i];
        }
    }
    return null;
}

function buscarPedidoActivo(idMesa) {
    for (var i = 0; i < pedidos.length; i++) {
        if (pedidos[i].tableId === idMesa && pedidos[i].status !== "Pagado") {
            return pedidos[i];
        }
    }
    return null;
}

function nombreMesa(idMesa) {
    var mesa = buscarPorId(mesas, idMesa);
    if (mesa) {
        return mesa.name;
    }
    return idMesa;
}

function ordenarPedidos(lista) {
    lista.sort(function (a, b) {
        return b.id - a.id;
    });
    return lista;
}

function listarPedidosActivos() {
    var lista = [];
    for (var i = 0; i < pedidos.length; i++) {
        if (pedidos[i].status !== "Pagado") {
            lista.push(pedidos[i]);
        }
    }
    return ordenarPedidos(lista);
}

// Evita que un nombre ingresado se interprete como una etiqueta HTML.
function textoSeguro(valor) {
    if (valor === null || valor === undefined) {
        return "";
    }
    return String(valor).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function textoBusqueda(valor) {
    // Permite buscar "aji" y encontrar "Ají".
    return String(valor).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function crearRuta(vista, parametros) {
    var ruta = rutaProyecto + "/" + vista + ".jsp";
    var separador = "?";
    if (parametros) {
        for (var nombre in parametros) {
            ruta = ruta + separador + encodeURIComponent(nombre) + "=" + encodeURIComponent(parametros[nombre]);
            separador = "&";
        }
    }
    return ruta;
}

function guardarMensaje(mensaje) {
    try {
        sessionStorage.setItem("restaurApp.flash", mensaje);
    } catch (error) {
        // La navegación sigue funcionando aunque el navegador bloquee este aviso.
    }
}

function irAPagina(vista, parametros, mensaje) {
    if (mensaje) {
        guardarMensaje(mensaje);
    }
    window.location.href = crearRuta(vista, parametros);
}

function icono(nombre) {
    return '<svg class="icon" aria-hidden="true"><use href="' + rutaProyecto
        + '/assets/img/icons.svg#' + nombre + '"></use></svg>';
}

function etiquetaEstado(estado) {
    var color = "neutral";
    if (estado === "Activo" || estado === "Disponible" || estado === "Pagado" || estado === "Entregado") {
        color = "success";
    } else if (estado === "Pendiente") {
        color = "warning";
    } else if (estado === "Listo" || estado === "En preparación") {
        color = "info";
    }
    return '<span class="badge badge-' + color + '">' + textoSeguro(estado) + '</span>';
}

function filaVacia(columnas, titulo, detalle) {
    return '<tr><td colspan="' + columnas + '" class="empty-cell"><strong>'
        + textoSeguro(titulo) + '</strong><span>' + textoSeguro(detalle) + '</span></td></tr>';
}

function enlaceAccion(vista, texto, parametros) {
    return '<a class="text-button" href="' + textoSeguro(crearRuta(vista, parametros)) + '">'
        + textoSeguro(texto) + '</a>';
}

function mostrarError(id, mensaje) {
    var aviso = document.getElementById(id);
    aviso.textContent = mensaje || "";
    aviso.hidden = !mensaje;
}

function mostrarAviso(mensaje, esError) {
    var aviso = document.getElementById("app-toast");
    aviso.querySelector("span").textContent = mensaje;
    aviso.classList.toggle("toast-error", Boolean(esError));
    aviso.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
        aviso.hidden = true;
    }, 5500);
}

function confirmarAccion(titulo, descripcion, textoBoton, accion) {
    var dialogo = document.getElementById("confirm-dialog");
    document.getElementById("confirm-title").textContent = titulo;
    document.getElementById("confirm-description").textContent = descripcion;
    document.getElementById("confirm-action").textContent = textoBoton;
    dialogo.returnValue = "cancel";
    dialogo.onclose = function () {
        if (dialogo.returnValue === "confirm") {
            accion();
        }
    };
    dialogo.showModal();
}

function llenarMesas(selector, incluirTodas) {
    var opciones = "";
    if (incluirTodas) {
        opciones = '<option value="">Todas las mesas</option>';
    }
    for (var i = 0; i < mesas.length; i++) {
        opciones = opciones + '<option value="' + mesas[i].id + '">' + textoSeguro(mesas[i].name) + '</option>';
    }
    selector.innerHTML = opciones;
}

// DATOS DE EJEMPLO Y GUARDADO EN EL NAVEGADOR

function crearDatosDeEjemplo() {
    var hoy = fechaHoy();
    var platosEjemplo = [
        {id: "P001", name: "Lomo saltado", category: "Fondo", priceCents: 2800, available: true, active: true},
        {id: "P002", name: "Ají de gallina", category: "Fondo", priceCents: 2400, available: true, active: true},
        {id: "P003", name: "Chicha morada", category: "Bebida", priceCents: 800, available: true, active: true},
        {id: "P004", name: "Tallarín saltado", category: "Fondo", priceCents: 2600, available: true, active: true},
        {id: "P005", name: "Arroz con pollo", category: "Fondo", priceCents: 2200, available: true, active: true},
        {id: "P006", name: "Limonada", category: "Bebida", priceCents: 700, available: true, active: true}
    ];
    var mesasEjemplo = [];
    for (var i = 1; i <= 6; i++) {
        var zona = "Salón principal";
        var capacidad = 4;
        if (i === 4 || i === 6) {
            zona = "Terraza";
        }
        if (i === 2 || i === 6) {
            capacidad = 2;
        }
        mesasEjemplo.push({id: "M00" + i, name: "Mesa 0" + i, zone: zona, capacity: capacidad, active: true});
    }

    function detalle(idPlato, cantidad) {
        var plato = buscarPorId(platosEjemplo, idPlato);
        return {dishId: idPlato, name: plato.name, unitPriceCents: plato.priceCents, quantity: cantidad};
    }

    // Ocho ventas de muestra: S/ 680.00 y 35 unidades entre los tres primeros platos.
    var cantidades = [[2, 1, 2], [1, 1, 1], [2, 2, 2], [2, 1, 1], [1, 1, 2], [1, 1, 2], [2, 2, 1], [1, 1, 2]];
    var pedidosEjemplo = [];
    for (var venta = 0; venta < cantidades.length; venta++) {
        var detalles = [];
        for (var producto = 0; producto < 3; producto++) {
            detalles.push(detalle("P00" + (producto + 1), cantidades[venta][producto]));
        }
        var metodo = "Tarjeta";
        if (venta < 5) {
            metodo = "Efectivo";
        }
        pedidosEjemplo.push({
            id: 130 + venta, tableId: "M00" + (venta % 6 + 1),
            createdAt: hoy + "T12:" + completarNumero(venta * 6, 2) + ":00",
            status: "Pagado", notes: "", items: detalles,
            payment: {method: metodo, paidAt: hoy + "T12:" + completarNumero(venta * 6 + 3, 2) + ":00"}
        });
    }
    pedidosEjemplo.push({id: 145, tableId: "M003", createdAt: hoy + "T13:32:00", status: "Listo",
        notes: "Un lomo sin cebolla.", items: [detalle("P001", 2), detalle("P002", 1), detalle("P003", 2)], payment: null});
    pedidosEjemplo.push({id: 144, tableId: "M005", createdAt: hoy + "T13:28:00", status: "En preparación",
        notes: "Sin ají en una porción.", items: [detalle("P004", 2), detalle("P002", 3)], payment: null});
    pedidosEjemplo.push({id: 143, tableId: "M002", createdAt: hoy + "T13:15:00", status: "Pendiente",
        notes: "", items: [detalle("P001", 1), detalle("P004", 1)], payment: null});

    return {
        version: 1, dishes: platosEjemplo, tables: mesasEjemplo, orders: pedidosEjemplo, drafts: {},
        users: [
            {id: "E001", name: "Ana Torres", email: "ana@restaurapp.pe", role: "Administrador", active: true},
            {id: "E002", name: "Luis Rojas", email: "luis@restaurapp.pe", role: "Mesero", active: true},
            {id: "E003", name: "María Soto", email: "maria@restaurapp.pe", role: "Cocina", active: true},
            {id: "E004", name: "Diego Ruiz", email: "diego@restaurapp.pe", role: "Cajero", active: true}
        ]
    };
}

function cargarDatos() {
    try {
        var guardados = JSON.parse(localStorage.getItem(claveDatos));
        if (guardados && guardados.version === 1 && Array.isArray(guardados.dishes)
                && Array.isArray(guardados.tables) && Array.isArray(guardados.users) && Array.isArray(guardados.orders)) {
            if (!guardados.drafts) {
                guardados.drafts = {};
            }
            return guardados;
        }
    } catch (error) {
        // Si no hay datos válidos, se cargan los ejemplos iniciales.
    }
    return crearDatosDeEjemplo();
}

function guardarDatos() {
    try {
        localStorage.setItem(claveDatos, JSON.stringify(datos));
    } catch (error) {
        mostrarAviso("El navegador no permite conservar los cambios al cerrar esta página.", true);
    }
}

// MENÚ, AVISOS Y ACCESO DE DEMOSTRACIÓN

function abrirMenu(abrir) {
    document.body.classList.toggle("menu-open", abrir);
    var boton = document.querySelector("[data-toggle-menu]");
    var fondo = document.querySelector("[data-close-menu]");
    if (boton) {
        boton.setAttribute("aria-expanded", String(abrir));
        fondo.hidden = !abrir;
    }
}

function iniciarControlesComunes() {
    document.querySelector("#app-toast button").onclick = function () {
        document.getElementById("app-toast").hidden = true;
    };
    var botonMenu = document.querySelector("[data-toggle-menu]");
    if (botonMenu) {
        botonMenu.onclick = function () {
            abrirMenu(!document.body.classList.contains("menu-open"));
        };
        document.querySelector("[data-close-menu]").onclick = function () {
            abrirMenu(false);
        };
    }
    document.onkeydown = function (evento) {
        if (evento.key === "Escape") {
            abrirMenu(false);
        }
    };
    var botonesImprimir = document.querySelectorAll("[data-print]");
    for (var i = 0; i < botonesImprimir.length; i++) {
        botonesImprimir[i].onclick = function () {
            window.print();
        };
    }
    var salir = document.querySelector("[data-logout]");
    if (salir) {
        salir.onclick = function () {
            guardarMensaje("Saliste de la demostración. Los datos de ejemplo se conservan en este navegador.");
        };
    }
    try {
        var mensaje = sessionStorage.getItem("restaurApp.flash");
        if (mensaje) {
            sessionStorage.removeItem("restaurApp.flash");
            mostrarAviso(mensaje);
        }
    } catch (error) {
        // Este aviso entre páginas es opcional.
    }
}

// PANTALLA DE INICIO

function mostrarInicio() {
    var ventasHoy = 0;
    var cantidadPagados = 0;
    var ocupadas = 0;
    var activas = 0;
    var pendientes = 0;
    var preparando = 0;
    var listos = 0;
    for (var i = 0; i < pedidos.length; i++) {
        var pedido = pedidos[i];
        if (pedido.status === "Pagado" && pedido.payment && pedido.payment.paidAt.slice(0, 10) === fechaHoy()) {
            ventasHoy = ventasHoy + calcularTotal(pedido);
            cantidadPagados++;
        }
        if (pedido.status === "Pendiente") { pendientes++; }
        if (pedido.status === "En preparación") { preparando++; }
        if (pedido.status === "Listo") { listos++; }
    }
    for (var m = 0; m < mesas.length; m++) {
        if (mesas[m].active) {
            activas++;
            if (buscarPedidoActivo(mesas[m].id)) { ocupadas++; }
        }
    }
    document.getElementById("today-label").textContent = new Date().toLocaleDateString("es-PE", {dateStyle: "long"});
    document.getElementById("home-sales").textContent = formatoSoles(ventasHoy);
    document.getElementById("home-paid").textContent = cantidadPagados + " pedidos pagados";
    document.getElementById("home-tables").textContent = ocupadas;
    document.getElementById("home-free").textContent = (activas - ocupadas) + " mesas disponibles";
    document.getElementById("home-kitchen").textContent = pendientes + preparando + listos;
    document.getElementById("home-kitchen-detail").textContent = pendientes + " pendiente · " + preparando + " en preparación · " + listos + " listo";
    var lista = listarPedidosActivos();
    var filas = "";
    for (var p = 0; p < lista.length; p++) {
        var destino = "cocina";
        if (lista[p].status === "Entregado") { destino = "cobro"; }
        filas = filas + "<tr><td>" + codigoPedido(lista[p]) + "</td><td>" + textoSeguro(nombreMesa(lista[p].tableId))
            + "</td><td>" + etiquetaEstado(lista[p].status) + '</td><td class="numeric">' + formatoSoles(calcularTotal(lista[p]))
            + "</td><td>" + enlaceAccion(destino, "Ver pedido", {pedido: lista[p].id}) + "</td></tr>";
    }
    if (!filas) { filas = filaVacia(5, "No hay pedidos en atención", "Selecciona una mesa para comenzar."); }
    document.getElementById("home-orders").innerHTML = filas;
}

// MANTENIMIENTOS: PLATOS, MESAS Y PERSONAL

function iniciarMantenimiento() {
    var lista;
    var prefijo;
    var columnas;
    if (paginaActual === "platos") {
        lista = platos; prefijo = "P"; columnas = 5;
    } else if (paginaActual === "mesas") {
        lista = mesas; prefijo = "M"; columnas = 6;
    } else {
        lista = usuarios; prefijo = "E"; columnas = 5;
    }
    var formulario = document.getElementById("crud-form");
    var idSeleccionado = "";

    function listarRegistros() {
        var busqueda = textoBusqueda(document.getElementById("search-records").value.trim());
        var estado = document.getElementById("filter-active").value;
        var filas = "";
        var cantidad = 0;
        for (var i = 0; i < lista.length; i++) {
            var registro = lista[i];
            var texto = registro.id + " " + registro.name;
            if (registro.email) { texto = texto + " " + registro.email; }
            if (textoBusqueda(texto).indexOf(busqueda) === -1) { continue; }
            if (estado !== "" && String(registro.active) !== estado) { continue; }
            cantidad++;
            var clase = "";
            var accion = "Activar";
            var estadoTexto = "Inactivo";
            if (registro.id === idSeleccionado) { clase = "selected"; }
            if (registro.active) { accion = "Desactivar"; estadoTexto = "Activo"; }
            filas = filas + '<tr class="' + clase + '"><td>' + registro.id + "</td><td>" + textoSeguro(registro.name);
            if (paginaActual === "platos") {
                var disponible = "No disponible";
                if (registro.available) { disponible = "Disponible"; }
                filas = filas + "<small>" + textoSeguro(registro.category) + " · " + disponible + "</small></td>"
                    + '<td class="numeric">' + formatoSoles(registro.priceCents) + "</td>";
            } else if (paginaActual === "mesas") {
                filas = filas + "</td><td>" + textoSeguro(registro.zone) + "</td><td>" + registro.capacity + "</td>";
            } else {
                filas = filas + "<small>" + textoSeguro(registro.email) + "</small></td><td>" + textoSeguro(registro.role) + "</td>";
            }
            filas = filas + "<td>" + etiquetaEstado(estadoTexto) + '</td><td><div class="row-actions">'
                + '<button type="button" class="text-button" data-edit="' + registro.id + '" aria-label="Editar '
                + textoSeguro(registro.name) + '">Editar</button><button type="button" class="text-button danger" data-toggle="'
                + registro.id + '" aria-label="' + accion + " " + textoSeguro(registro.name) + '">' + accion + '</button></div></td></tr>';
        }
        if (!filas) { filas = filaVacia(columnas, "No encontramos registros", "Cambia la búsqueda o crea un nuevo registro."); }
        document.getElementById("crud-records").innerHTML = filas;
        document.getElementById("record-count").textContent = cantidad + " registros";
        var editar = document.querySelectorAll("#crud-records [data-edit]");
        for (var e = 0; e < editar.length; e++) {
            editar[e].onclick = function () { cargarRegistro(this.getAttribute("data-edit")); };
        }
        var cambiar = document.querySelectorAll("#crud-records [data-toggle]");
        for (var c = 0; c < cambiar.length; c++) {
            cambiar[c].onclick = function () { cambiarEstadoRegistro(this.getAttribute("data-toggle")); };
        }
    }

    function limpiarFormulario() {
        formulario.reset();
        idSeleccionado = "";
        document.getElementById("registro-id").value = "";
        document.getElementById("form-title").textContent = "Nuevo registro";
        document.getElementById("form-mode").textContent = "Alta";
        formulario.querySelector('button[type="submit"]').textContent = "Registrar";
        if (paginaActual === "usuarios") { document.getElementById("clave").required = true; }
        mostrarError("crud-error", "");
        listarRegistros();
    }

    function cargarRegistro(id) {
        var registro = buscarPorId(lista, id);
        if (!registro) { return; }
        idSeleccionado = id;
        document.getElementById("registro-id").value = id;
        document.getElementById("nombre").value = registro.name;
        document.getElementById("activo").value = String(registro.active);
        if (paginaActual === "platos") {
            document.getElementById("categoria").value = registro.category;
            document.getElementById("precio").value = (registro.priceCents / 100).toFixed(2);
            document.getElementById("disponible").value = String(registro.available);
        } else if (paginaActual === "mesas") {
            document.getElementById("zona").value = registro.zone;
            document.getElementById("capacidad").value = registro.capacity;
        } else {
            document.getElementById("email").value = registro.email;
            document.getElementById("rol").value = registro.role;
            document.getElementById("clave").value = "";
            document.getElementById("clave").required = false;
        }
        document.getElementById("form-title").textContent = "Editar registro";
        document.getElementById("form-mode").textContent = id;
        formulario.querySelector('button[type="submit"]').textContent = "Actualizar";
        mostrarError("crud-error", "");
        listarRegistros();
        document.getElementById("nombre").focus();
    }

    function cambiarEstadoRegistro(id) {
        var registro = buscarPorId(lista, id);
        if (!registro) { return; }
        if (paginaActual === "mesas" && registro.active && buscarPedidoActivo(id)) {
            mostrarAviso("La mesa tiene un pedido activo. Cierra su atención antes de desactivarla.", true);
            return;
        }
        if (paginaActual === "usuarios" && id === "E001" && registro.active) {
            mostrarAviso("No puedes desactivar al usuario que está utilizando la demostración.", true);
            return;
        }
        var accion = "Activar";
        var descripcion = "El registro volverá a estar disponible.";
        if (registro.active) {
            accion = "Desactivar";
            descripcion = "El registro dejará de usarse en nuevas operaciones. Su historial se conserva.";
        }
        confirmarAccion(accion + " " + registro.name, descripcion, accion, function () {
            registro.active = !registro.active;
            guardarDatos();
            if (idSeleccionado === id) { cargarRegistro(id); } else { listarRegistros(); }
            mostrarAviso("Estado del registro actualizado.");
        });
    }

    function guardarRegistro(evento) {
        evento.preventDefault();
        mostrarError("crud-error", "");
        if (!formulario.reportValidity()) { return; }
        var nombre = document.getElementById("nombre").value.trim();
        var activo = document.getElementById("activo").value === "true";
        var correo = "";
        if (paginaActual === "usuarios") { correo = document.getElementById("email").value.trim().toLowerCase(); }
        if (nombre.length < 3) {
            mostrarError("crud-error", "Escribe un nombre de al menos 3 caracteres.");
            return;
        }
        var mayorId = 0;
        for (var i = 0; i < lista.length; i++) {
            var numero = Number(lista[i].id.substring(1));
            if (numero > mayorId) { mayorId = numero; }
            var duplicado = textoBusqueda(lista[i].name) === textoBusqueda(nombre);
            if (paginaActual === "usuarios") { duplicado = textoBusqueda(lista[i].email) === textoBusqueda(correo); }
            if (lista[i].id !== idSeleccionado && duplicado) {
                mostrarError("crud-error", "Ya existe un registro con ese nombre o correo.");
                return;
            }
        }
        if (paginaActual === "mesas" && idSeleccionado && !activo && buscarPedidoActivo(idSeleccionado)) {
            mostrarError("crud-error", "No puedes desactivar una mesa con un pedido activo.");
            return;
        }
        if (paginaActual === "usuarios" && idSeleccionado === "E001"
                && (!activo || document.getElementById("rol").value !== "Administrador")) {
            mostrarError("crud-error", "Conserva activo al administrador que utiliza la demostración.");
            return;
        }
        var registro = buscarPorId(lista, idSeleccionado);
        var esNuevo = !registro;
        if (esNuevo) { registro = {id: prefijo + completarNumero(mayorId + 1, 3)}; }
        // Primero validar y después asignar: un error no debe modificar el registro.
        var precio;
        var capacidad;
        if (paginaActual === "platos") {
            precio = Number(document.getElementById("precio").value);
            if (!Number.isFinite(precio) || precio <= 0 || precio > 9999.99) {
                mostrarError("crud-error", "El precio debe ser mayor que cero y menor o igual a 9999.99.");
                return;
            }
        } else if (paginaActual === "mesas") {
            capacidad = Number(document.getElementById("capacidad").value);
            if (!Number.isInteger(capacidad) || capacidad < 1 || capacidad > 20) {
                mostrarError("crud-error", "La capacidad debe ser un entero entre 1 y 20.");
                return;
            }
        }
        registro.name = nombre;
        registro.active = activo;
        if (paginaActual === "platos") {
            registro.category = document.getElementById("categoria").value;
            registro.priceCents = Math.round(precio * 100);
            registro.available = document.getElementById("disponible").value === "true";
        } else if (paginaActual === "mesas") {
            registro.zone = document.getElementById("zona").value;
            registro.capacity = capacidad;
        } else {
            registro.email = correo;
            registro.role = document.getElementById("rol").value;
            // La contraseña es de muestra: no se guarda en localStorage.
        }
        if (esNuevo) { lista.push(registro); }
        guardarDatos();
        limpiarFormulario();
        mostrarAviso("Registro guardado correctamente.");
    }

    formulario.onsubmit = guardarRegistro;
    document.getElementById("search-records").oninput = listarRegistros;
    document.getElementById("filter-active").onchange = listarRegistros;
    document.getElementById("clear-form").onclick = limpiarFormulario;
    limpiarFormulario();
}

// CONSULTAS Y REPORTES

function iniciarFechas() {
    var parametros = new URLSearchParams(window.location.search);
    document.getElementById("desde").value = parametros.get("desde") || fechaHoy();
    document.getElementById("hasta").value = parametros.get("hasta") || fechaHoy();
}

// Las pestañas abren otra sección de la misma JSP y conservan los filtros.
function iniciarPestanasModulo() {
    var enlaces = document.querySelectorAll("[data-module-tab]");
    for (var i = 0; i < enlaces.length; i++) {
        enlaces[i].onclick = function () {
            var anteriores = new URLSearchParams(window.location.search);
            var parametros = {tipo: this.getAttribute("data-module-tab")};
            var campos = ["desde", "hasta", "mesa", "estado"];
            for (var c = 0; c < campos.length; c++) {
                var campo = document.getElementById(campos[c]);
                var valor = campo ? campo.value : anteriores.get(campos[c]);
                if (valor) { parametros[campos[c]] = valor; }
            }
            var mesa = document.getElementById("consume-table");
            if (mesa) { parametros.mesa = mesa.value; }
            this.href = crearRuta(paginaActual, parametros);
        };
    }
}

function validarFechas() {
    var desde = document.getElementById("desde").value;
    var hasta = document.getElementById("hasta").value;
    if (!desde || !hasta || desde > hasta) {
        mostrarError("filter-error", "Selecciona un periodo válido: Desde no puede ser posterior a Hasta.");
        return false;
    }
    mostrarError("filter-error", "");
    return true;
}

function estaEnPeriodo(fecha) {
    var dia = fecha.substring(0, 10);
    return dia >= document.getElementById("desde").value && dia <= document.getElementById("hasta").value;
}

function iniciarConsultaPedidos() {
    iniciarFechas();
    llenarMesas(document.getElementById("mesa"), true);
    var parametros = new URLSearchParams(window.location.search);
    document.getElementById("mesa").value = parametros.get("mesa") || "";
    document.getElementById("estado").value = parametros.get("estado") || "";
    function consultarPedidos(evento) {
        if (evento) { evento.preventDefault(); }
        if (!validarFechas()) { return; }
        var mesa = document.getElementById("mesa").value;
        var estado = document.getElementById("estado").value;
        var lista = ordenarPedidos(pedidos.slice());
        var filas = "";
        var cantidad = 0;
        for (var i = 0; i < lista.length; i++) {
            var pedido = lista[i];
            if (!estaEnPeriodo(pedido.createdAt)) { continue; }
            if (mesa && pedido.tableId !== mesa) { continue; }
            if (estado && pedido.status !== estado) { continue; }
            cantidad++;
            filas = filas + "<tr><td>" + codigoPedido(pedido) + "</td><td>" + textoSeguro(formatoFecha(pedido.createdAt))
                + "</td><td>" + textoSeguro(nombreMesa(pedido.tableId)) + "</td><td>" + etiquetaEstado(pedido.status)
                + '</td><td class="numeric">' + formatoSoles(calcularTotal(pedido)) + "</td><td>"
                + enlaceAccion("consultas", "Ver consumo", {tipo: "consumo", pedido: pedido.id, mesa: pedido.tableId,
                    desde: document.getElementById("desde").value, hasta: document.getElementById("hasta").value, estado: estado}) + "</td></tr>";
        }
        if (!filas) { filas = filaVacia(6, "No hay pedidos con estos filtros", "Cambia el periodo, la mesa o el estado."); }
        document.getElementById("query-orders").innerHTML = filas;
        document.getElementById("query-count").textContent = cantidad + " pedidos encontrados";
    }
    document.getElementById("filter-form").onsubmit = consultarPedidos;
    consultarPedidos();
}

function filasDetalle(pedido) {
    var filas = "";
    for (var i = 0; i < pedido.items.length; i++) {
        var detalle = pedido.items[i];
        filas = filas + "<tr><td>" + textoSeguro(detalle.name) + "</td><td>" + detalle.quantity
            + '</td><td class="numeric">' + formatoSoles(detalle.unitPriceCents)
            + '</td><td class="numeric">' + formatoSoles(detalle.quantity * detalle.unitPriceCents) + "</td></tr>";
    }
    return filas;
}

function iniciarConsultaConsumo() {
    var parametros = new URLSearchParams(window.location.search);
    var inicial = buscarPorId(pedidos, parametros.get("pedido"));
    var selectorMesa = document.getElementById("consume-table");
    var selectorPedido = document.getElementById("consume-order");
    llenarMesas(selectorMesa, false);
    if (inicial) {
        selectorMesa.value = inicial.tableId;
    } else if (parametros.get("mesa")) {
        selectorMesa.value = parametros.get("mesa");
    } else {
        var activos = listarPedidosActivos();
        if (activos.length > 0) { selectorMesa.value = activos[0].tableId; }
    }
    function cargarPedidosMesa() {
        var opciones = "";
        var lista = ordenarPedidos(pedidos.slice());
        for (var i = 0; i < lista.length; i++) {
            if (lista[i].tableId === selectorMesa.value) {
                opciones = opciones + '<option value="' + lista[i].id + '">' + codigoPedido(lista[i])
                    + " · " + textoSeguro(lista[i].status) + "</option>";
            }
        }
        selectorPedido.innerHTML = opciones;
    }
    function consultarConsumo(evento) {
        if (evento) { evento.preventDefault(); }
        var pedido = buscarPorId(pedidos, selectorPedido.value);
        if (!pedido) {
            document.getElementById("consumption-title").textContent = "Sin consumo registrado";
            document.getElementById("consumption-status").innerHTML = "";
            document.getElementById("consumption-lines").innerHTML = filaVacia(4, "Esta mesa no tiene pedidos", "Selecciona otra mesa para consultar.");
            document.getElementById("consumption-total").textContent = formatoSoles(0);
            document.getElementById("consumption-note").textContent = "";
            return;
        }
        document.getElementById("consumption-title").textContent = nombreMesa(pedido.tableId) + " · Pedido " + codigoPedido(pedido);
        document.getElementById("consumption-status").innerHTML = etiquetaEstado(pedido.status);
        document.getElementById("consumption-lines").innerHTML = filasDetalle(pedido);
        document.getElementById("consumption-total").textContent = formatoSoles(calcularTotal(pedido));
        var observaciones = "Sin observaciones.";
        if (pedido.notes) { observaciones = "Observaciones: " + pedido.notes; }
        document.getElementById("consumption-note").textContent = observaciones;
    }
    selectorMesa.onchange = function () { cargarPedidosMesa(); consultarConsumo(); };
    document.getElementById("consumption-form").onsubmit = consultarConsumo;
    cargarPedidosMesa();
    if (inicial) { selectorPedido.value = inicial.id; }
    consultarConsumo();
}

function iniciarReportes() {
    iniciarFechas();
    function generarReporte(evento) {
        if (evento) { evento.preventDefault(); }
        if (!validarFechas()) { return; }
        var ventas = [];
        var total = 0;
        for (var i = 0; i < pedidos.length; i++) {
            if (pedidos[i].status === "Pagado" && pedidos[i].payment && estaEnPeriodo(pedidos[i].payment.paidAt)) {
                ventas.push(pedidos[i]);
                total = total + calcularTotal(pedidos[i]);
            }
        }
        var desde = new Date(document.getElementById("desde").value + "T12:00:00").toLocaleDateString("es-PE");
        var hasta = new Date(document.getElementById("hasta").value + "T12:00:00").toLocaleDateString("es-PE");
        document.getElementById("report-period").textContent = "Periodo: " + desde + " al " + hasta + " · Local principal · Importes en soles";
        if (seccionActual === "ventas") {
            mostrarReporteVentas(ventas, total);
        } else {
            mostrarReporteProductos(ventas, total);
        }
    }
    document.getElementById("filter-form").onsubmit = generarReporte;
    generarReporte();
}

function mostrarReporteVentas(ventas, total) {
    var promedio = 0;
    if (ventas.length > 0) { promedio = Math.round(total / ventas.length); }
    document.getElementById("report-total").textContent = formatoSoles(total);
    document.getElementById("report-count").textContent = ventas.length;
    document.getElementById("report-average").textContent = formatoSoles(promedio);
    var metodos = ["Efectivo", "Tarjeta"];
    var filas = "";
    for (var m = 0; m < metodos.length; m++) {
        var cantidad = 0;
        var subtotal = 0;
        for (var i = 0; i < ventas.length; i++) {
            if (ventas[i].payment.method === metodos[m]) {
                cantidad++;
                subtotal = subtotal + calcularTotal(ventas[i]);
            }
        }
        if (cantidad > 0) {
            filas = filas + "<tr><td>" + metodos[m] + "</td><td>" + cantidad + '</td><td class="numeric">'
                + formatoSoles(subtotal) + "</td></tr>";
        }
    }
    if (ventas.length > 0) {
        filas = filas + "<tr><td>TOTAL</td><td><strong>" + ventas.length + '</strong></td><td class="numeric"><strong>'
            + formatoSoles(total) + "</strong></td></tr>";
    } else {
        filas = filaVacia(3, "No se registraron ventas en este periodo", "Solo se incluyen pedidos pagados.");
    }
    document.getElementById("sales-report").innerHTML = filas;
}

function mostrarReporteProductos(ventas, total) {
    var resumen = [];
    var unidades = 0;
    for (var i = 0; i < ventas.length; i++) {
        for (var d = 0; d < ventas[i].items.length; d++) {
            var detalle = ventas[i].items[d];
            var producto = buscarPorId(resumen, detalle.dishId);
            if (!producto) {
                producto = {id: detalle.dishId, name: detalle.name, quantity: 0, revenue: 0};
                resumen.push(producto);
            }
            producto.quantity = producto.quantity + detalle.quantity;
            producto.revenue = producto.revenue + detalle.quantity * detalle.unitPriceCents;
            unidades = unidades + detalle.quantity;
        }
    }
    resumen.sort(function (a, b) {
        if (a.quantity !== b.quantity) { return b.quantity - a.quantity; }
        if (a.revenue !== b.revenue) { return b.revenue - a.revenue; }
        return a.name.localeCompare(b.name, "es");
    });
    var filas = "";
    for (var p = 0; p < resumen.length; p++) {
        var fila = resumen[p];
        var precioPromedio = Math.round(fila.revenue / fila.quantity);
        filas = filas + "<tr><td>" + textoSeguro(fila.name) + "</td><td>" + fila.quantity
            + '</td><td class="numeric">' + formatoSoles(precioPromedio) + '</td><td class="numeric">'
            + formatoSoles(fila.revenue) + "</td></tr>";
    }
    if (!filas) { filas = filaVacia(4, "No hay productos vendidos en este periodo", "Prueba con otro rango de fechas."); }
    document.getElementById("products-report").innerHTML = filas;
    document.getElementById("products-units").textContent = unidades + " unidades vendidas";
    document.getElementById("products-total").textContent = formatoSoles(total);
}

// Se ejecuta solamente el código de la página que está abierta.
guardarDatos();
iniciarControlesComunes();
if (paginaActual === "inicio") { mostrarInicio(); }
if (paginaActual === "platos" || paginaActual === "mesas" || paginaActual === "usuarios") { iniciarMantenimiento(); }
if (paginaActual === "consultas") {
    if (seccionActual === "consumo") { iniciarConsultaConsumo(); }
    else { iniciarConsultaPedidos(); }
    iniciarPestanasModulo();
}
if (paginaActual === "reportes") {
    iniciarReportes();
    iniciarPestanasModulo();
}

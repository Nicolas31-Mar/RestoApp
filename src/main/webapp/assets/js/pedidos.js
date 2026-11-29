// ATENCIÓN DE MESAS, PEDIDO, COCINA Y COBRO
// Este archivo utiliza los datos y las funciones comunes de app.js.

function copiarDetalles(detalles) {
    var copia = [];
    for (var i = 0; i < detalles.length; i++) {
        copia.push({dishId: detalles[i].dishId, name: detalles[i].name,
            unitPriceCents: detalles[i].unitPriceCents, quantity: detalles[i].quantity});
    }
    return copia;
}

function primeraMesaDisponible() {
    for (var i = 0; i < mesas.length; i++) {
        if (mesas[i].active && !buscarPedidoActivo(mesas[i].id)) {
            return mesas[i].id;
        }
    }
    for (var m = 0; m < mesas.length; m++) {
        if (mesas[m].active) { return mesas[m].id; }
    }
    return "";
}

function elegirMesaInicial(parametros) {
    var mesa = buscarPorId(mesas, parametros.get("mesa"));
    if (mesa && mesa.active) { return mesa.id; }
    return primeraMesaDisponible();
}

// 1. SELECCIONAR UNA MESA

function iniciarAtencionMesas() {
    var parametros = new URLSearchParams(window.location.search);
    var idMesaSeleccionada = elegirMesaInicial(parametros);

    function mostrarMesas() {
        var filas = "";
        var disponibles = 0;
        var ocupadas = 0;
        var busqueda = textoBusqueda(document.getElementById("search-tables").value.trim());
        for (var i = 0; i < mesas.length; i++) {
            var mesa = mesas[i];
            if (!mesa.active) { continue; }
            var pedido = buscarPedidoActivo(mesa.id);
            if (pedido) { ocupadas++; } else { disponibles++; }
            if (textoBusqueda(mesa.name + " " + mesa.zone).indexOf(busqueda) === -1) { continue; }
            var estado = "Disponible";
            var numeroPedido = "—";
            var clase = "";
            if (pedido) { estado = pedido.status; numeroPedido = codigoPedido(pedido); }
            if (mesa.id === idMesaSeleccionada) { clase = "selected"; }
            filas = filas + '<tr class="' + clase + '"><td>' + textoSeguro(mesa.name) + "<small>"
                + textoSeguro(mesa.zone) + "</small></td><td>" + mesa.capacity + " personas</td><td>"
                + etiquetaEstado(estado) + "</td><td>" + numeroPedido + '</td><td><button type="button" class="text-button" data-table="'
                + mesa.id + '" aria-label="Seleccionar ' + textoSeguro(mesa.name) + '">Seleccionar</button></td></tr>';
        }
        if (!filas) { filas = filaVacia(5, "No encontramos mesas", "Prueba con otro número o zona."); }
        document.getElementById("table-summary").innerHTML = etiquetaEstado(disponibles + " disponibles") + " " + etiquetaEstado(ocupadas + " en atención");
        document.getElementById("attention-tables").innerHTML = filas;
        var botones = document.querySelectorAll("#attention-tables [data-table]");
        for (var b = 0; b < botones.length; b++) {
            botones[b].onclick = function () {
                idMesaSeleccionada = this.getAttribute("data-table");
                mostrarMesas();
            };
        }
        mostrarDetalleMesa();
    }

    function mostrarDetalleMesa() {
        var mesa = buscarPorId(mesas, idMesaSeleccionada);
        var detalle = document.getElementById("table-detail");
        if (!mesa) {
            detalle.innerHTML = '<h2>No hay mesas activas</h2><p class="help-text">Registra o activa una mesa desde el mantenimiento.</p>';
            return;
        }
        var pedido = buscarPedidoActivo(mesa.id);
        var estado = "Disponible";
        var destino = "pedido";
        var textoBoton = "Tomar pedido";
        var indicacion = "La mesa se ocupa al guardar el pedido.";
        var parametros = {mesa: mesa.id};
        if (pedido) {
            estado = pedido.status;
            parametros.pedido = pedido.id;
            textoBoton = "Continuar atención";
            indicacion = "Continúa el pedido activo de esta mesa.";
            if (pedido.status === "Entregado") {
                destino = "cobro";
            } else if (pedido.status !== "Pendiente") {
                destino = "cocina";
            }
        }
        var contenido = "<h2>" + textoSeguro(mesa.name) + "</h2>" + etiquetaEstado(estado)
            + '<dl class="detail-list"><div><dt>Ubicación</dt><dd>' + textoSeguro(mesa.zone)
            + "</dd></div><div><dt>Capacidad</dt><dd>" + mesa.capacity
            + " personas</dd></div><div><dt>Responsable</dt><dd>Ana Torres</dd></div>";
        if (pedido) {
            contenido = contenido + "<div><dt>Pedido</dt><dd>" + codigoPedido(pedido) + "</dd></div>"
                + "<div><dt>Consumo</dt><dd>" + formatoSoles(calcularTotal(pedido)) + "</dd></div>";
        }
        contenido = contenido + '</dl><a class="btn btn-primary" href="' + textoSeguro(crearRuta(destino, parametros))
            + '">' + textoBoton + icono("arrow") + '</a><p class="help-text">' + indicacion + "</p>";
        detalle.innerHTML = contenido;
    }

    document.getElementById("search-tables").oninput = mostrarMesas;
    mostrarMesas();
}

// 2. AGREGAR PRODUCTOS Y GUARDAR EL PEDIDO

function iniciarPedido() {
    var parametros = new URLSearchParams(window.location.search);
    var pedidoInicial = buscarPorId(pedidos, parametros.get("pedido"));
    var idMesaSeleccionada = elegirMesaInicial(parametros);
    if (pedidoInicial && pedidoInicial.status !== "Pagado") { idMesaSeleccionada = pedidoInicial.tableId; }
    var formulario = document.getElementById("add-item-form");
    var borrador;
    var pedidoExistente;
    var bloqueado = false;
    var guardando = false;

    function guardarBorrador() {
        if (idMesaSeleccionada && !bloqueado) {
            datos.drafts[idMesaSeleccionada] = borrador;
            guardarDatos();
        }
    }

    function cargarPedidoMesa() {
        pedidoExistente = buscarPedidoActivo(idMesaSeleccionada);
        bloqueado = Boolean(pedidoExistente && pedidoExistente.status !== "Pendiente");
        borrador = datos.drafts[idMesaSeleccionada];
        if (!borrador) { borrador = {items: [], notes: ""}; }
        if (pedidoExistente && (!datos.drafts[idMesaSeleccionada] || bloqueado)) {
            borrador = {items: copiarDetalles(pedidoExistente.items), notes: pedidoExistente.notes};
        }
        document.getElementById("order-note").value = borrador.notes;
        mostrarError("order-error", "");
        mostrarPedido();
    }

    function mostrarPedido() {
        var opcionesMesas = "";
        for (var m = 0; m < mesas.length; m++) {
            if (mesas[m].active || mesas[m].id === idMesaSeleccionada) {
                var atencion = " · Disponible";
                if (buscarPedidoActivo(mesas[m].id)) { atencion = " · Pedido activo"; }
                opcionesMesas = opcionesMesas + '<option value="' + mesas[m].id + '">'
                    + textoSeguro(mesas[m].name) + atencion + "</option>";
            }
        }
        document.getElementById("order-table").innerHTML = opcionesMesas;
        document.getElementById("order-table").value = idMesaSeleccionada;
        var anterior = document.getElementById("product").value;
        var opcionesPlatos = "";
        for (var p = 0; p < platos.length; p++) {
            if (platos[p].active && platos[p].available) {
                opcionesPlatos = opcionesPlatos + '<option value="' + platos[p].id + '">'
                    + textoSeguro(platos[p].name) + " · " + formatoSoles(platos[p].priceCents) + "</option>";
            }
        }
        document.getElementById("product").innerHTML = opcionesPlatos;
        var platoAnterior = buscarPorId(platos, anterior);
        if (platoAnterior && platoAnterior.active && platoAnterior.available) {
            document.getElementById("product").value = anterior;
        }
        document.getElementById("add-item").disabled = bloqueado || !idMesaSeleccionada || !document.getElementById("product").value;
        document.getElementById("product").disabled = bloqueado;
        document.getElementById("quantity").disabled = bloqueado;
        document.getElementById("order-note").readOnly = bloqueado;
        var filas = "";
        var unidades = 0;
        for (var i = 0; i < borrador.items.length; i++) {
            var detalle = borrador.items[i];
            unidades = unidades + detalle.quantity;
            filas = filas + "<tr><td>" + textoSeguro(detalle.name) + '</td><td class="numeric">'
                + formatoSoles(detalle.unitPriceCents) + "</td><td>";
            if (bloqueado) {
                filas = filas + detalle.quantity;
            } else {
                filas = filas + '<div class="quantity-control"><button type="button" data-delta="-1" data-index="' + i
                    + '" aria-label="Reducir cantidad de ' + textoSeguro(detalle.name) + '">−</button>'
                    + '<input type="number" min="1" max="99" step="1" value="' + detalle.quantity + '" data-line="' + i
                    + '" aria-label="Cantidad de ' + textoSeguro(detalle.name) + '">'
                    + '<button type="button" data-delta="1" data-index="' + i + '" aria-label="Aumentar cantidad de '
                    + textoSeguro(detalle.name) + '">+</button></div>';
            }
            filas = filas + '</td><td class="numeric">' + formatoSoles(detalle.quantity * detalle.unitPriceCents) + "</td><td>";
            if (bloqueado) {
                filas = filas + "Enviado a cocina";
            } else {
                filas = filas + '<button type="button" class="text-button danger" data-remove="' + i
                    + '" aria-label="Quitar ' + textoSeguro(detalle.name) + '">Quitar</button>';
            }
            filas = filas + "</td></tr>";
        }
        if (!filas) { filas = filaVacia(5, "Tu pedido está vacío", "Selecciona un producto y pulsa Agregar."); }
        document.getElementById("order-lines").innerHTML = filas;
        document.getElementById("order-units").textContent = borrador.items.length + " productos · " + unidades + " unidades";
        document.getElementById("order-total").textContent = formatoSoles(calcularTotal(borrador));
        var textoGuardar = "Guardar y enviar a cocina";
        if (pedidoExistente) { textoGuardar = "Guardar cambios del pedido"; }
        if (bloqueado) { textoGuardar = "Ver estado en cocina"; }
        document.getElementById("save-order").innerHTML = textoGuardar + icono("arrow");
        document.getElementById("save-order").disabled = !idMesaSeleccionada || guardando;
        var aviso = document.getElementById("order-notice");
        aviso.hidden = !pedidoExistente;
        if (pedidoExistente) {
            var indicacion = "Puedes modificarlo mientras permanezca pendiente.";
            if (bloqueado) { indicacion = "El pedido ya fue enviado. Consulta su estado en cocina."; }
            aviso.textContent = "Pedido " + codigoPedido(pedidoExistente) + " · " + pedidoExistente.status + ". " + indicacion;
        }
        asignarBotonesDetalle();
    }

    function asignarBotonesDetalle() {
        var quitar = document.querySelectorAll("#order-lines [data-remove]");
        for (var q = 0; q < quitar.length; q++) {
            quitar[q].onclick = function () {
                if (bloqueado) { return; }
                borrador.items.splice(Number(this.getAttribute("data-remove")), 1);
                guardarBorrador();
                mostrarPedido();
            };
        }
        var botones = document.querySelectorAll("#order-lines [data-delta]");
        for (var b = 0; b < botones.length; b++) {
            botones[b].onclick = function () {
                var posicion = Number(this.getAttribute("data-index"));
                var cambio = Number(this.getAttribute("data-delta"));
                cambiarCantidad(posicion, borrador.items[posicion].quantity + cambio);
            };
        }
        var cantidades = document.querySelectorAll("#order-lines [data-line]");
        for (var c = 0; c < cantidades.length; c++) {
            cantidades[c].onchange = function () {
                cambiarCantidad(Number(this.getAttribute("data-line")), Number(this.value));
            };
        }
    }

    function cambiarCantidad(posicion, cantidad) {
        if (bloqueado) { return; }
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
            mostrarError("order-error", "La cantidad debe ser un entero entre 1 y 99.");
            mostrarPedido();
            return;
        }
        borrador.items[posicion].quantity = cantidad;
        mostrarError("order-error", "");
        guardarBorrador();
        mostrarPedido();
    }

    function agregarProducto(evento) {
        evento.preventDefault();
        if (bloqueado || !idMesaSeleccionada || !formulario.reportValidity()) { return; }
        var plato = buscarPorId(platos, document.getElementById("product").value);
        var cantidad = Number(document.getElementById("quantity").value);
        if (!plato || !plato.active || !plato.available || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
            mostrarError("order-error", "Selecciona un producto disponible y una cantidad entre 1 y 99.");
            return;
        }
        var detalle = null;
        for (var i = 0; i < borrador.items.length; i++) {
            if (borrador.items[i].dishId === plato.id) { detalle = borrador.items[i]; break; }
        }
        if (detalle) {
            if (detalle.quantity + cantidad > 99) {
                mostrarError("order-error", "La cantidad máxima por producto es 99.");
                return;
            }
            detalle.quantity = detalle.quantity + cantidad;
        } else {
            borrador.items.push({dishId: plato.id, name: plato.name, unitPriceCents: plato.priceCents, quantity: cantidad});
        }
        mostrarError("order-error", "");
        guardarBorrador();
        mostrarPedido();
        mostrarAviso(plato.name + " agregado al pedido.");
    }

    function guardarPedido() {
        if (guardando) { return; }
        if (bloqueado) { irAPagina("cocina", {pedido: pedidoExistente.id}); return; }
        mostrarError("order-error", "");
        var mesa = buscarPorId(mesas, idMesaSeleccionada);
        if (!mesa || !mesa.active) {
            mostrarError("order-error", "Selecciona una mesa activa.");
            return;
        }
        if (borrador.items.length === 0) {
            mostrarError("order-error", "Agrega al menos un producto antes de guardar.");
            document.getElementById("product").focus();
            return;
        }
        var actual = buscarPedidoActivo(idMesaSeleccionada);
        if (actual && (!pedidoExistente || actual.id !== pedidoExistente.id || actual.status !== "Pendiente")) {
            mostrarError("order-error", "La mesa ya tiene un pedido activo. Continúa ese pedido.");
            return;
        }
        for (var i = 0; i < borrador.items.length; i++) {
            var plato = buscarPorId(platos, borrador.items[i].dishId);
            if (!plato || !plato.active || !plato.available) {
                mostrarError("order-error", "Uno de los productos dejó de estar disponible. Retíralo antes de guardar.");
                return;
            }
        }
        guardando = true;
        document.getElementById("save-order").disabled = true;
        var pedido = pedidoExistente;
        if (!pedido) {
            var ultimoId = 145;
            for (var p = 0; p < pedidos.length; p++) {
                if (pedidos[p].id > ultimoId) { ultimoId = pedidos[p].id; }
            }
            pedido = {id: ultimoId + 1, tableId: idMesaSeleccionada, createdAt: fechaHoraActual(), status: "Pendiente", payment: null};
            pedidos.push(pedido);
        }
        pedido.items = copiarDetalles(borrador.items);
        pedido.notes = document.getElementById("order-note").value.trim();
        delete datos.drafts[idMesaSeleccionada];
        guardarDatos();
        irAPagina("cocina", {pedido: pedido.id}, "Pedido " + codigoPedido(pedido) + " guardado correctamente.");
    }

    formulario.onsubmit = agregarProducto;
    document.getElementById("order-table").onchange = function () {
        guardarBorrador();
        idMesaSeleccionada = this.value;
        cargarPedidoMesa();
    };
    document.getElementById("order-note").oninput = function () {
        borrador.notes = this.value;
        guardarBorrador();
    };
    document.getElementById("save-order").onclick = guardarPedido;
    cargarPedidoMesa();
}

// 3. PREPARACIÓN Y ENTREGA EN COCINA

function siguienteEstado(estado) {
    if (estado === "Pendiente") { return "En preparación"; }
    if (estado === "En preparación") { return "Listo"; }
    if (estado === "Listo") { return "Entregado"; }
    return "";
}

function iniciarCocina() {
    var parametros = new URLSearchParams(window.location.search);
    var idSeleccionado = Number(parametros.get("pedido"));

    function mostrarPedidosCocina() {
        var activos = listarPedidosActivos();
        var visibles = [];
        var filtro = document.getElementById("kitchen-filter").value;
        var pendientes = 0;
        var preparando = 0;
        var listos = 0;
        for (var i = 0; i < activos.length; i++) {
            if (activos[i].status === "Pendiente") { pendientes++; }
            if (activos[i].status === "En preparación") { preparando++; }
            if (activos[i].status === "Listo") { listos++; }
            if (!filtro || activos[i].status === filtro) { visibles.push(activos[i]); }
        }
        if (!buscarPorId(visibles, idSeleccionado)) {
            idSeleccionado = 0;
            if (visibles.length > 0) { idSeleccionado = visibles[0].id; }
        }
        document.getElementById("kitchen-summary").innerHTML = etiquetaEstado(pendientes + " pendiente") + " "
            + etiquetaEstado(preparando + " en preparación") + " " + etiquetaEstado(listos + " listo");
        var filas = "";
        for (var p = 0; p < visibles.length; p++) {
            var pedido = visibles[p];
            var clase = "";
            if (pedido.id === idSeleccionado) { clase = "selected"; }
            filas = filas + '<tr class="' + clase + '"><td>' + codigoPedido(pedido) + "</td><td>"
                + textoSeguro(nombreMesa(pedido.tableId)) + "</td><td>" + textoSeguro(pedido.createdAt.slice(11, 16))
                + "</td><td>" + etiquetaEstado(pedido.status) + '</td><td class="numeric">'
                + formatoSoles(calcularTotal(pedido)) + '</td><td><button type="button" class="text-button" data-order="'
                + pedido.id + '" aria-label="Seleccionar pedido ' + codigoPedido(pedido) + '">Seleccionar</button></td></tr>';
        }
        if (!filas) { filas = filaVacia(6, "No hay pedidos con este estado", "Los pedidos nuevos aparecerán aquí."); }
        document.getElementById("kitchen-orders").innerHTML = filas;
        var botones = document.querySelectorAll("#kitchen-orders [data-order]");
        for (var b = 0; b < botones.length; b++) {
            botones[b].onclick = function () {
                idSeleccionado = Number(this.getAttribute("data-order"));
                mostrarPedidosCocina();
            };
        }
        mostrarDetalleCocina();
    }

    function mostrarDetalleCocina() {
        var panel = document.getElementById("kitchen-detail");
        var pedido = buscarPorId(pedidos, idSeleccionado);
        panel.hidden = !pedido;
        if (!pedido) { return; }
        var contenido = '<div class="section-heading"><h2>Pedido ' + codigoPedido(pedido) + " · "
            + textoSeguro(nombreMesa(pedido.tableId)) + "</h2>" + etiquetaEstado(pedido.status)
            + '</div><div class="kitchen-columns"><div><ul class="order-items">';
        for (var i = 0; i < pedido.items.length; i++) {
            contenido = contenido + "<li>" + pedido.items[i].quantity + " × " + textoSeguro(pedido.items[i].name) + "</li>";
        }
        var nota = pedido.notes || "Sin observaciones.";
        contenido = contenido + '</ul><div class="kitchen-note"><strong>Nota para cocina</strong>'
            + textoSeguro(nota) + '</div></div><div class="kitchen-control">';
        var siguiente = siguienteEstado(pedido.status);
        if (siguiente) {
            var textoBoton = "Marcar como listo";
            if (pedido.status === "Pendiente") { textoBoton = "Comenzar preparación"; }
            if (pedido.status === "Listo") { textoBoton = "Confirmar entrega"; }
            contenido = contenido + '<div class="field"><label for="next-status">Siguiente estado permitido</label>'
                + '<select class="form-select" id="next-status"><option>' + siguiente + '</option></select></div>'
                + '<button type="button" class="btn btn-primary" id="advance-order">' + textoBoton + icono("arrow") + "</button>";
        } else {
            contenido = contenido + '<a class="btn btn-primary" href="' + textoSeguro(crearRuta("cobro", {pedido: pedido.id}))
                + '">Ir a cobrar' + icono("arrow") + "</a>";
        }
        contenido = contenido + '<p class="help-text">Cocina prepara y marca Listo. El mesero confirma la entrega antes del cobro.</p></div></div>';
        panel.innerHTML = contenido;
        if (siguiente) { document.getElementById("advance-order").onclick = avanzarPedido; }
    }

    function avanzarPedido() {
        var pedido = buscarPorId(pedidos, idSeleccionado);
        if (!pedido) { return; }
        var siguiente = siguienteEstado(pedido.status);
        if (!siguiente) { return; }
        pedido.status = siguiente;
        guardarDatos();
        mostrarPedidosCocina();
        mostrarAviso("Pedido " + codigoPedido(pedido) + ": " + siguiente + ".");
    }

    document.getElementById("kitchen-filter").onchange = mostrarPedidosCocina;
    mostrarPedidosCocina();
}

// 4. COBRAR Y LIBERAR LA MESA

function iniciarCobro() {
    var parametros = new URLSearchParams(window.location.search);
    var idSeleccionado = Number(parametros.get("pedido"));
    var cobrando = false;
    var selector = document.getElementById("payment-order");

    function pedidoParaCobrar() {
        var pedido = buscarPorId(pedidos, idSeleccionado);
        if (pedido && pedido.status === "Entregado" && !pedido.payment) { return pedido; }
        return null;
    }

    function cargarPedidosEntregados() {
        var activos = listarPedidosActivos();
        var entregados = [];
        var opciones = "";
        for (var i = 0; i < activos.length; i++) {
            if (activos[i].status === "Entregado" && !activos[i].payment) {
                entregados.push(activos[i]);
                opciones = opciones + '<option value="' + activos[i].id + '">' + codigoPedido(activos[i]) + " · "
                    + textoSeguro(nombreMesa(activos[i].tableId)) + " · " + formatoSoles(calcularTotal(activos[i])) + "</option>";
            }
        }
        if (!buscarPorId(entregados, idSeleccionado)) {
            idSeleccionado = 0;
            if (entregados.length > 0) { idSeleccionado = entregados[0].id; }
        }
        if (!opciones) { opciones = '<option value="">Sin pedidos entregados</option>'; }
        selector.innerHTML = opciones;
        selector.value = idSeleccionado || "";
        selector.disabled = entregados.length === 0;
        mostrarCuenta();
    }

    function mostrarCuenta() {
        var pedido = pedidoParaCobrar();
        document.getElementById("payment-empty").hidden = Boolean(pedido);
        document.getElementById("payment-content").hidden = !pedido;
        document.getElementById("payment-state").hidden = !pedido;
        if (!pedido) { return; }
        var total = calcularTotal(pedido);
        var subtotal = Math.round(total / 1.18);
        document.getElementById("payment-title").textContent = nombreMesa(pedido.tableId) + " · Pedido " + codigoPedido(pedido);
        document.getElementById("payment-lines").innerHTML = filasDetalle(pedido);
        document.getElementById("payment-subtotal").textContent = formatoSoles(subtotal);
        document.getElementById("payment-tax").textContent = formatoSoles(total - subtotal);
        document.getElementById("payment-total").textContent = formatoSoles(total);
        document.getElementById("received").value = (Math.ceil(total / 1000) * 10).toFixed(2);
        mostrarError("payment-error", "");
        calcularVuelto();
    }

    function calcularVuelto() {
        var pedido = pedidoParaCobrar();
        if (!pedido) { return; }
        var efectivo = document.getElementById("payment-method").value === "Efectivo";
        var recibido = Math.round(Number(document.getElementById("received").value) * 100);
        var vuelto = recibido - calcularTotal(pedido);
        document.getElementById("received-field").hidden = !efectivo;
        document.getElementById("received").disabled = !efectivo;
        document.getElementById("received").required = efectivo;
        var etiqueta = "Vuelto";
        var importe = Math.abs(vuelto);
        if (vuelto < 0) { etiqueta = "Falta por recibir"; }
        if (!efectivo) { etiqueta = "Importe a cobrar"; importe = calcularTotal(pedido); }
        document.getElementById("change-label").textContent = etiqueta;
        document.getElementById("payment-change").textContent = formatoSoles(importe);
        document.querySelector(".change-box").classList.toggle("insufficient", efectivo && vuelto < 0);
    }

    function registrarPago(evento) {
        evento.preventDefault();
        if (cobrando) { return; }
        mostrarError("payment-error", "");
        var pedido = pedidoParaCobrar();
        if (!pedido) {
            mostrarError("payment-error", "Este pedido ya fue cobrado o todavía no está entregado.");
            return;
        }
        if (!document.getElementById("payment-form").reportValidity()) { return; }
        var total = calcularTotal(pedido);
        var metodo = document.getElementById("payment-method").value;
        var recibido = total;
        if (metodo === "Efectivo") { recibido = Math.round(Number(document.getElementById("received").value) * 100); }
        if (!Number.isFinite(recibido) || recibido < total) {
            mostrarError("payment-error", "El efectivo recibido debe cubrir el total del pedido.");
            document.getElementById("received").focus();
            return;
        }
        cobrando = true;
        document.getElementById("confirm-payment").disabled = true;
        pedido.status = "Pagado";
        pedido.payment = {method: metodo, receivedCents: recibido, changeCents: recibido - total, paidAt: fechaHoraActual()};
        guardarDatos();
        cargarPedidosEntregados();
        var mensaje = "Pedido " + codigoPedido(pedido) + " · " + nombreMesa(pedido.tableId) + " · " + formatoSoles(total) + " · " + metodo;
        if (metodo === "Efectivo") { mensaje = mensaje + " · Vuelto: " + formatoSoles(recibido - total); }
        var aviso = document.getElementById("payment-success");
        aviso.innerHTML = "<strong>Pago registrado correctamente</strong><span>" + textoSeguro(mensaje)
            + '.</span><span>La mesa vuelve a estar disponible.</span><a class="btn btn-secondary" href="'
            + textoSeguro(crearRuta("atencion-mesas", {mesa: pedido.tableId})) + '">Volver a mesas</a>';
        aviso.hidden = false;
        aviso.scrollIntoView({block: "nearest"});
        cobrando = false;
        document.getElementById("confirm-payment").disabled = false;
        mostrarAviso("Pago registrado. La mesa está disponible.");
    }

    selector.onchange = function () {
        idSeleccionado = Number(this.value);
        document.getElementById("payment-success").hidden = true;
        mostrarCuenta();
    };
    document.getElementById("received").oninput = calcularVuelto;
    document.getElementById("payment-method").onchange = calcularVuelto;
    document.getElementById("payment-form").onsubmit = registrarPago;
    cargarPedidosEntregados();
}

if (paginaActual === "atencion-mesas") { iniciarAtencionMesas(); }
if (paginaActual === "pedido") { iniciarPedido(); }
if (paginaActual === "cocina") { iniciarCocina(); }
if (paginaActual === "cobro") { iniciarCobro(); }

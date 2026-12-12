document.addEventListener("DOMContentLoaded", function () {

    const contexto = document.body.dataset.context;

    const endpointMesas = contexto + "/MesaServlet";
    const endpointPlatos = contexto + "/PlatoServlet";
    const endpointPedidos = contexto + "/PedidoServlet";

    const formulario = document.getElementById("add-item-form");

    const selectMesa = document.getElementById("order-table");
    const selectPlato = document.getElementById("product");
    const campoCantidad = document.getElementById("quantity");

    const botonAgregar = document.getElementById("add-item");
    const botonGuardar = document.getElementById("save-order");

    const tablaDetalles = document.getElementById("order-lines");
    const totalPedido = document.getElementById("order-total");
    const unidadesPedido = document.getElementById("order-units");

    const observacion = document.getElementById("order-note");

    const mensajeAviso = document.getElementById("order-notice");
    const mensajeError = document.getElementById("order-error");

    let mesas = [];
    let platos = [];
    let detalles = [];

    function mostrarAviso(mensaje, tipo) {

        mensajeAviso.textContent = mensaje;
        mensajeAviso.className = "alert alert-" + tipo;
        mensajeAviso.hidden = false;
    }

    function mostrarError(mensaje) {

        mensajeError.textContent = mensaje;
        mensajeError.hidden = false;
    }

    function limpiarMensajes() {

        mensajeAviso.hidden = true;
        mensajeError.hidden = true;
    }

    function escaparHTML(texto) {

        return String(texto).replace(/[&<>"']/g, function (caracter) {

            const equivalencias = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return equivalencias[caracter];
        });
    }

    function formatoPrecio(centimos) {

        return "S/ " + (centimos / 100).toFixed(2);
    }

    async function consultar(endpoint) {

        const respuesta = await fetch(endpoint);

        if (respuesta.status === 401) {
            throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los datos del servidor.");
        }

        return await respuesta.json();
    }

    async function cargarMesas() {

        const datos = await consultar(endpointMesas);

        mesas = datos.filter(mesa => mesa.active === true);

        selectMesa.innerHTML = '<option value="">Selecciona una mesa</option>';

        mesas.forEach(mesa => {

            const opcion = document.createElement("option");

            opcion.value = mesa.id;
            opcion.textContent =
                mesa.name + " - " + mesa.zone;

            selectMesa.appendChild(opcion);
        });
    }

    async function cargarPlatos() {

        const datos = await consultar(endpointPlatos);

        platos = datos.filter(plato =>
            plato.active === true && plato.available === true
        );

        selectPlato.innerHTML = '<option value="">Selecciona un plato</option>';

        platos.forEach(plato => {

            const opcion = document.createElement("option");

            opcion.value = plato.id;
            opcion.textContent =
                plato.name + " - " + formatoPrecio(plato.priceCents);

            selectPlato.appendChild(opcion);
        });
    }

    function buscarPlato(id) {

        return platos.find(plato => plato.id === id);
    }

    function renderizarDetalles() {

        tablaDetalles.innerHTML = "";

        if (detalles.length === 0) {

            tablaDetalles.innerHTML =
                '<tr><td colspan="5" class="text-center">' +
                'Agrega productos al pedido.</td></tr>';
        }

        let total = 0;
        let unidades = 0;

        detalles.forEach((detalle, indice) => {

            const subtotal = detalle.priceCents * detalle.quantity;

            total += subtotal;
            unidades += detalle.quantity;

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${escaparHTML(detalle.name)}</td>
                <td>${formatoPrecio(detalle.priceCents)}</td>
                <td>
                    <input type="number"
                        class="form-control cantidad-detalle"
                        data-index="${indice}"
                        min="1" max="99"
                        value="${detalle.quantity}">
                </td>
                <td>${formatoPrecio(subtotal)}</td>
                <td>
                    <button type="button"
                        class="btn btn-danger btn-sm eliminar-detalle"
                        data-index="${indice}">
                        Quitar
                    </button>
                </td>
            `;

            tablaDetalles.appendChild(fila);
        });

        totalPedido.textContent = formatoPrecio(total);

        unidadesPedido.textContent =
            unidades + (unidades === 1 ? " unidad" : " unidades");

        botonGuardar.disabled =
            detalles.length === 0 || !selectMesa.value;
    }

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        limpiarMensajes();

        const idPlato = Number(selectPlato.value);
        const cantidad = Number(campoCantidad.value);

        if (!selectMesa.value) {
            mostrarError("Selecciona una mesa.");
            return;
        }

        if (!idPlato || !Number.isInteger(cantidad)
                || cantidad < 1 || cantidad > 99) {

            mostrarError("Selecciona un plato y una cantidad válida.");
            return;
        }

        const plato = buscarPlato(idPlato);

        if (!plato) {
            mostrarError("El plato seleccionado no está disponible.");
            return;
        }

        const existente = detalles.find(
            detalle => detalle.idPlato === idPlato
        );

        if (existente) {

            if (existente.quantity + cantidad > 99) {
                mostrarError("La cantidad total no puede superar 99.");
                return;
            }

            existente.quantity += cantidad;

        } else {

            detalles.push({
                idPlato: plato.id,
                name: plato.name,
                priceCents: plato.priceCents,
                quantity: cantidad
            });
        }

        campoCantidad.value = 1;

        renderizarDetalles();
    });

    tablaDetalles.addEventListener("change", function (evento) {

        if (!evento.target.classList.contains("cantidad-detalle")) {
            return;
        }

        const indice = Number(evento.target.dataset.index);
        const cantidad = Number(evento.target.value);

        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {

            mostrarError("La cantidad debe estar entre 1 y 99.");
            renderizarDetalles();
            return;
        }

        detalles[indice].quantity = cantidad;

        limpiarMensajes();
        renderizarDetalles();
    });

    tablaDetalles.addEventListener("click", function (evento) {

        if (!evento.target.classList.contains("eliminar-detalle")) {
            return;
        }

        const indice = Number(evento.target.dataset.index);

        detalles.splice(indice, 1);

        renderizarDetalles();
    });

    selectMesa.addEventListener("change", function () {

        botonGuardar.disabled =
            detalles.length === 0 || !selectMesa.value;
    });

    botonGuardar.addEventListener("click", async function () {

        limpiarMensajes();

        if (!selectMesa.value || detalles.length === 0) {
            mostrarError("Selecciona una mesa y agrega productos.");
            return;
        }

        const datos = new URLSearchParams();

        datos.append("accion", "registrar");
        datos.append("idMesa", selectMesa.value);
        datos.append("observacion", observacion.value.trim());

        detalles.forEach(detalle => {

            datos.append("idPlato", detalle.idPlato);
            datos.append("cantidad", detalle.quantity);

            datos.append(
                "precioUnitario",
                (detalle.priceCents / 100).toFixed(2)
            );
        });

        botonGuardar.disabled = true;
        botonGuardar.textContent = "Guardando...";

        try {

            const respuesta = await fetch(endpointPedidos, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
                },
                body: datos.toString()
            });

            if (respuesta.status === 401) {
                throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
            }

            if (!respuesta.ok) {

                const texto = await respuesta.text();

                throw new Error(
                    texto || "No se pudo registrar el pedido."
                );
            }

            const resultado = await respuesta.json();

            if (!resultado.success) {
                throw new Error("No se pudo registrar el pedido.");
            }

            detalles = [];

            observacion.value = "";

            selectMesa.value = "";

            campoCantidad.value = 1;

            renderizarDetalles();

            mostrarAviso(
                "Pedido #" + resultado.idPedido +
                " registrado correctamente. Estado: Pendiente.",
                "success"
            );

        } catch (error) {

            mostrarError(error.message);

        } finally {

            botonGuardar.textContent = "Guardar pedido";

            botonGuardar.disabled =
                detalles.length === 0 || !selectMesa.value;
        }
    });

    async function iniciar() {

        try {

            await Promise.all([
                cargarMesas(),
                cargarPlatos()
            ]);

            botonAgregar.disabled = false;

            renderizarDetalles();

        } catch (error) {

            mostrarError(error.message);

            botonAgregar.disabled = true;
            botonGuardar.disabled = true;
        }
    }

    iniciar();

});
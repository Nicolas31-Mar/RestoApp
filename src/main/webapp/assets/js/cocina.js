document.addEventListener("DOMContentLoaded", function () {

    const contexto = document.body.dataset.context;
    const endpoint = contexto + "/PedidoServlet";

    const tabla = document.getElementById("kitchen-orders");
    const detalle = document.getElementById("kitchen-detail");
    const resumen = document.getElementById("kitchen-summary");
    const filtro = document.getElementById("kitchen-filter");
    const aviso = document.getElementById("kitchen-notice");

    let pedidos = [];
    let pedidoSeleccionado = null;

    function escaparHTML(texto) {

        return String(texto ?? "").replace(/[&<>"']/g, function (caracter) {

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

        return "S/ " + (Number(centimos || 0) / 100).toFixed(2);
    }

    function mostrarAviso(mensaje, tipo) {

        aviso.textContent = mensaje;
        aviso.className = "alert alert-" + tipo;
        aviso.hidden = false;
    }

    function ocultarAviso() {

        aviso.hidden = true;
    }

    async function cargarPedidos() {

        try {

            const respuesta = await fetch(endpoint);

            if (respuesta.status === 401) {
                throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
            }

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar los pedidos.");
            }

            pedidos = await respuesta.json();

            renderizarResumen();
            renderizarPedidos();

            if (pedidoSeleccionado) {

                pedidoSeleccionado = pedidos.find(
                    pedido => pedido.id === pedidoSeleccionado.id
                ) || null;

                if (pedidoSeleccionado) {
                    mostrarDetalle(pedidoSeleccionado);
                } else {
                    detalle.innerHTML = `
                        <div class="card-body">
                            <p class="text-muted">
                                Selecciona un pedido para consultar sus productos.
                            </p>
                        </div>
                    `;
                }
            }

        } catch (error) {

            mostrarAviso(error.message, "danger");

            tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No se pudieron cargar los pedidos.
                    </td>
                </tr>
            `;
        }
    }

    function renderizarResumen() {

        const pendientes = pedidos.filter(
            pedido => pedido.status === "Pendiente"
        ).length;

        const preparacion = pedidos.filter(
            pedido => pedido.status === "En preparación"
        ).length;

        const listos = pedidos.filter(
            pedido => pedido.status === "Listo"
        ).length;

        const entregados = pedidos.filter(
            pedido => pedido.status === "Entregado"
        ).length;

        resumen.innerHTML = `
            <span class="badge bg-secondary">
                Pendientes: ${pendientes}
            </span>

            <span class="badge bg-warning text-dark">
                En preparación: ${preparacion}
            </span>

            <span class="badge bg-success">
                Listos: ${listos}
            </span>

            <span class="badge bg-info text-dark">
                Entregados: ${entregados}
            </span>
        `;
    }

    function obtenerClaseEstado(estado) {

        switch (estado) {

            case "Pendiente":
                return "bg-secondary";

            case "En preparación":
                return "bg-warning text-dark";

            case "Listo":
                return "bg-success";

            case "Entregado":
                return "bg-info text-dark";

            default:
                return "bg-secondary";
        }
    }

    function formatoHora(fecha) {

        if (!fecha) {
            return "-";
        }

        const partes = fecha.split("T");

        if (partes.length < 2) {
            return fecha;
        }

        return partes[1].substring(0, 5);
    }

    function renderizarPedidos() {

        const estadoFiltro = filtro.value;

        const filtrados = pedidos.filter(pedido =>
            estadoFiltro === "" || pedido.status === estadoFiltro
        );

        tabla.innerHTML = "";

        if (filtrados.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No hay pedidos para mostrar.
                    </td>
                </tr>
            `;

            return;
        }

        filtrados.forEach(pedido => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>#${pedido.id}</td>

                <td>${escaparHTML(pedido.tableName)}</td>

                <td>${formatoHora(pedido.createdAt)}</td>

                <td>
                    <span class="badge ${obtenerClaseEstado(pedido.status)}">
                        ${escaparHTML(pedido.status)}
                    </span>
                </td>

                <td>${formatoPrecio(pedido.totalCents)}</td>

                <td>
                    <button type="button"
                        class="btn btn-outline-primary btn-sm ver-pedido"
                        data-id="${pedido.id}">
                        Ver pedido
                    </button>
                </td>
            `;

            tabla.appendChild(fila);
        });
    }

    function obtenerSiguienteEstado(estado) {

        switch (estado) {

            case "Pendiente":
                return "En preparación";

            case "En preparación":
                return "Listo";

            case "Listo":
                return "Entregado";

            default:
                return null;
        }
    }

    function obtenerTextoBoton(estado) {

        switch (estado) {

            case "Pendiente":
                return "Iniciar preparación";

            case "En preparación":
                return "Marcar como listo";

            case "Listo":
                return "Entregar pedido";

            default:
                return null;
        }
    }

    function mostrarDetalle(pedido) {

        pedidoSeleccionado = pedido;

        const productos = pedido.items || [];

        let filas = "";

        if (productos.length === 0) {

            filas = `
                <tr>
                    <td colspan="4" class="text-center">
                        Este pedido no tiene productos registrados.
                    </td>
                </tr>
            `;

        } else {

            productos.forEach(producto => {

                const subtotal =
                    producto.unitPriceCents * producto.quantity;

                filas += `
                    <tr>
                        <td>${escaparHTML(producto.name)}</td>
                        <td>${formatoPrecio(producto.unitPriceCents)}</td>
                        <td>${producto.quantity}</td>
                        <td>${formatoPrecio(subtotal)}</td>
                    </tr>
                `;
            });
        }

        const siguienteEstado =
            obtenerSiguienteEstado(pedido.status);

        const textoBoton =
            obtenerTextoBoton(pedido.status);

        let botonAccion = "";

        if (siguienteEstado) {

            botonAccion = `
                <button type="button"
                    class="btn btn-primary"
                    id="actualizar-estado">
                    ${textoBoton}
                </button>
            `;
        }

        detalle.innerHTML = `
            <div class="card-body">

                <div class="section-heading">
                    <h2>Pedido #${pedido.id}</h2>

                    <span class="badge ${obtenerClaseEstado(pedido.status)}">
                        ${escaparHTML(pedido.status)}
                    </span>
                </div>

                <p>
                    <strong>Mesa:</strong>
                    ${escaparHTML(pedido.tableName)}
                </p>

                <p>
                    <strong>Hora:</strong>
                    ${formatoHora(pedido.createdAt)}
                </p>

                <h3>Productos del pedido</h3>

                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Precio</th>
                                <th>Cantidad</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${filas}
                        </tbody>
                    </table>
                </div>

                <p>
                    <strong>Observación para cocina:</strong>
                    ${escaparHTML(pedido.notes || "Sin observaciones")}
                </p>

                <h4>Total: ${formatoPrecio(pedido.totalCents)}</h4>

                ${botonAccion}

            </div>
        `;

        const boton = document.getElementById("actualizar-estado");

        if (boton) {

            boton.addEventListener("click", function () {

                actualizarEstado(pedido.id, siguienteEstado);
            });
        }
    }

    async function actualizarEstado(idPedido, estado) {

        ocultarAviso();

        const datos = new URLSearchParams();

        datos.append("accion", "estado");
        datos.append("idPedido", idPedido);
        datos.append("estado", estado);

        try {

            const respuesta = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
                },
                body: datos.toString()
            });

            if (respuesta.status === 401) {
                throw new Error("Tu sesión ha expirado.");
            }

            if (!respuesta.ok) {

                const texto = await respuesta.text();

                throw new Error(
                    texto || "No se pudo actualizar el estado."
                );
            }

            const resultado = await respuesta.json();

            if (!resultado.success) {
                throw new Error("No se pudo actualizar el estado.");
            }

            mostrarAviso(
                "El pedido #" + idPedido +
                " ahora está: " + estado + ".",
                "success"
            );

            await cargarPedidos();

        } catch (error) {

            mostrarAviso(error.message, "danger");
        }
    }

    tabla.addEventListener("click", function (evento) {

        const boton = evento.target.closest(".ver-pedido");

        if (!boton) {
            return;
        }

        const id = Number(boton.dataset.id);

        const pedido = pedidos.find(
            elemento => elemento.id === id
        );

        if (pedido) {
            mostrarDetalle(pedido);
        }
    });

    filtro.addEventListener("change", renderizarPedidos);

    cargarPedidos();

});
(() => {
    "use strict";

    const contexto = document.body.dataset.context || "";

    const tablaMesas = document.getElementById("attention-tables");
    const resumen = document.getElementById("table-summary");
    const detalle = document.getElementById("table-detail");
    const buscador = document.getElementById("search-tables");
    const aviso = document.getElementById("attention-notice");

    let mesas = [];
    let pedidos = [];
    let mesaSeleccionada = null;

    const urlMesas = `${contexto}/MesaServlet`;
    const urlPedidos = `${contexto}/PedidoServlet`;

    function mostrarAviso(mensaje, tipo = "info") {
        aviso.innerHTML = `
            <div class="alert alert-${tipo}" role="alert">
                ${escaparHTML(mensaje)}
            </div>
        `;
    }

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caracter]);
    }

    function formatoMoneda(centavos) {
        return (Number(centavos || 0) / 100).toLocaleString("es-PE", {
            style: "currency",
            currency: "PEN"
        });
    }

    async function obtenerJSON(url) {
        const respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!respuesta.ok) {
            throw new Error(`Error al consultar el servidor (${respuesta.status}).`);
        }

        return respuesta.json();
    }

    async function cargarDatos() {
        try {
            mostrarAviso("Cargando información de las mesas...");

            const [datosMesas, datosPedidos] = await Promise.all([
                obtenerJSON(urlMesas),
                obtenerJSON(urlPedidos)
            ]);

            if (!Array.isArray(datosMesas) || !Array.isArray(datosPedidos)) {
                throw new Error("El servidor devolvió información con un formato inesperado.");
            }

            mesas = datosMesas.filter(mesa => mesa.active === true);
            pedidos = datosPedidos;

            aviso.innerHTML = "";
            actualizarResumen();
            renderizarMesas();

        } catch (error) {
            console.error("Error en Atención de mesas:", error);

            mostrarAviso(
                "No se pudo cargar la información. Verifica la conexión con el servidor.",
                "danger"
            );

            tablaMesas.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        No se pudo cargar la información.
                    </td>
                </tr>
            `;
        }
    }

    function obtenerPedidoMesa(idMesa) {
        return pedidos.find(pedido =>
            Number(pedido.tableId) === Number(idMesa)
        ) || null;
    }

    function actualizarResumen() {
        const ocupadas = mesas.filter(mesa =>
            obtenerPedidoMesa(mesa.id) !== null
        ).length;

        const disponibles = mesas.length - ocupadas;

        resumen.innerHTML = `
            <span class="badge bg-success">
                Disponibles: ${disponibles}
            </span>

            <span class="badge bg-danger">
                Ocupadas: ${ocupadas}
            </span>

            <span class="badge bg-secondary">
                Total: ${mesas.length}
            </span>
        `;
    }

    function renderizarMesas() {
        const busqueda = buscador.value.trim().toLowerCase();

        const filtradas = mesas.filter(mesa => {
            const nombre = String(mesa.name || "").toLowerCase();
            const zona = String(mesa.zone || "").toLowerCase();

            return nombre.includes(busqueda) || zona.includes(busqueda);
        });

        if (filtradas.length === 0) {
            tablaMesas.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        No se encontraron mesas.
                    </td>
                </tr>
            `;
            return;
        }

        tablaMesas.innerHTML = filtradas.map(mesa => {
            const pedido = obtenerPedidoMesa(mesa.id);
            const ocupada = pedido !== null;

            return `
                <tr>
                    <td>
                        <strong>${escaparHTML(mesa.name)}</strong>
                        <br>
                        <small class="text-muted">
                            ${escaparHTML(mesa.zone || "Sin zona")}
                        </small>
                    </td>

                    <td>${escaparHTML(mesa.capacity)}</td>

                    <td>
                        <span class="badge ${ocupada ? "bg-danger" : "bg-success"}">
                            ${ocupada ? "Ocupada" : "Disponible"}
                        </span>
                    </td>

                    <td>
                        ${pedido
                            ? `#${escaparHTML(pedido.id)} · ${escaparHTML(pedido.status)}`
                            : "Sin pedido"}
                    </td>

                    <td>
                        <button
                            type="button"
                            class="btn btn-sm btn-outline-primary"
                            data-mesa-id="${escaparHTML(mesa.id)}">
                            Ver detalle
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function mostrarDetalle(idMesa) {
        const mesa = mesas.find(item =>
            Number(item.id) === Number(idMesa)
        );

        if (!mesa) {
            return;
        }

        mesaSeleccionada = mesa;

        const pedido = obtenerPedidoMesa(mesa.id);

        if (!pedido) {
            detalle.innerHTML = `
                <div class="card-body">
                    <h2 class="h5">${escaparHTML(mesa.name)}</h2>

                    <span class="badge bg-success">Disponible</span>

                    <hr>

                    <p>
                        <strong>Zona:</strong>
                        ${escaparHTML(mesa.zone || "Sin zona")}
                    </p>

                    <p>
                        <strong>Capacidad:</strong>
                        ${escaparHTML(mesa.capacity)}
                    </p>

                    <p class="text-muted">
                        Esta mesa no tiene pedidos activos.
                    </p>

                    <a href="${contexto}/pedido.jsp"
                       class="btn btn-primary">
                        Ir a registrar pedido
                    </a>
                </div>
            `;
            return;
        }

        const productos = Array.isArray(pedido.items)
            ? pedido.items
            : [];

        detalle.innerHTML = `
            <div class="card-body">
                <h2 class="h5">${escaparHTML(mesa.name)}</h2>

                <span class="badge bg-danger">Ocupada</span>

                <hr>

                <p>
                    <strong>Pedido:</strong>
                    #${escaparHTML(pedido.id)}
                </p>

                <p>
                    <strong>Estado:</strong>
                    ${escaparHTML(pedido.status)}
                </p>

                <h3 class="h6 mt-3">Productos</h3>

                ${productos.length > 0
                    ? `<ul class="list-group list-group-flush">
                        ${productos.map(producto => `
                            <li class="list-group-item px-0">
                                <div class="d-flex justify-content-between">
                                    <span>
                                        ${escaparHTML(producto.name)}
                                        × ${escaparHTML(producto.quantity)}
                                    </span>

                                    <strong>
                                        ${formatoMoneda(
                                            Number(producto.unitPriceCents) *
                                            Number(producto.quantity)
                                        )}
                                    </strong>
                                </div>
                            </li>
                        `).join("")}
                    </ul>`
                    : `<p class="text-muted">Sin productos registrados.</p>`
                }

                <hr>

                <p>
                    <strong>Observación:</strong>
                    ${escaparHTML(pedido.notes || "Sin observaciones")}
                </p>

                <div class="d-flex justify-content-between">
                    <strong>Total:</strong>
                    <strong>${formatoMoneda(pedido.totalCents)}</strong>
                </div>

                <a href="${contexto}/pedido.jsp"
                   class="btn btn-outline-primary mt-3 w-100">
                    Ir a pedidos
                </a>
            </div>
        `;
    }

    tablaMesas.addEventListener("click", evento => {
        const boton = evento.target.closest("[data-mesa-id]");

        if (!boton) {
            return;
        }

        mostrarDetalle(boton.dataset.mesaId);
    });

    buscador.addEventListener("input", renderizarMesas);

    cargarDatos();

    // Actualiza la información cada 15 segundos.
    setInterval(cargarDatos, 15000);

})();
document.addEventListener("DOMContentLoaded", function () {

    const contexto = document.body.dataset.context;
    const endpoint = contexto + "/MesaServlet";

    const formulario = document.getElementById("crud-form");
    const tabla = document.getElementById("crud-records");

    const campoId = document.getElementById("registro-id");
    const campoAccion = document.getElementById("accion");

    const campoNombre = document.getElementById("nombre");
    const campoZona = document.getElementById("zona");
    const campoCapacidad = document.getElementById("capacidad");
    const campoActivo = document.getElementById("activo");

    const buscador = document.getElementById("search-records");
    const filtroEstado = document.getElementById("filter-active");

    const tituloFormulario = document.getElementById("form-title");
    const modoFormulario = document.getElementById("form-mode");
    const botonLimpiar = document.getElementById("clear-form");

    const botonRegistrar = formulario.querySelector(
        'button[type="submit"]'
    );

    const mensajeError = document.getElementById("crud-error");
    const contador = document.getElementById("record-count");

    let mesas = [];

    // Mostrar mensajes
    function mostrarMensaje(mensaje, error) {

        mensajeError.textContent = mensaje;
        mensajeError.hidden = false;

        mensajeError.classList.toggle("alert-danger", error);
        mensajeError.classList.toggle("alert-success", !error);
    }

    function ocultarMensaje() {

        mensajeError.hidden = true;
        mensajeError.textContent = "";
    }

    // Escapar texto para evitar insertar HTML
    function escaparHTML(texto) {

        return String(texto ?? "").replace(/[&<>"']/g, function (caracter) {

            const equivalencias = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return equivalencias[caracter];
        });
    }

    // Consultar mesas al Servlet
    async function cargarMesas() {

        try {

            const respuesta = await fetch(endpoint);

            if (!respuesta.ok) {

                if (respuesta.status === 401) {
                    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
                }

                throw new Error("No se pudieron cargar las mesas.");
            }

            mesas = await respuesta.json();

            mostrarMesas();

        } catch (error) {

            console.error(error);
            mostrarMensaje(error.message, true);
        }
    }

    // Mostrar mesas en la tabla
    function mostrarMesas() {

        const busqueda = buscador.value.toLowerCase().trim();
        const estado = filtroEstado.value;

        const filtradas = mesas.filter(function (mesa) {

            const coincideTexto =
                String(mesa.id).includes(busqueda)
                || mesa.name.toLowerCase().includes(busqueda)
                || mesa.zone.toLowerCase().includes(busqueda);

            const coincideEstado =
                estado === ""
                || String(mesa.active) === estado;

            return coincideTexto && coincideEstado;
        });

        tabla.innerHTML = "";

        if (filtradas.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No se encontraron mesas.
                    </td>
                </tr>
            `;

            contador.textContent = "0 registros";
            return;
        }

        filtradas.forEach(function (mesa) {

            const fila = document.createElement("tr");

            const estadoTexto = mesa.active ? "Activo" : "Inactivo";

            const estadoClase = mesa.active
                ? "badge bg-success"
                : "badge bg-secondary";

            fila.innerHTML = `
                <td>${mesa.id}</td>

                <td>${escaparHTML(mesa.name)}</td>

                <td>${escaparHTML(mesa.zone)}</td>

                <td>${mesa.capacity} personas</td>

                <td>
                    <span class="${estadoClase}">
                        ${estadoTexto}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-editar"
                        data-id="${mesa.id}">
                        Editar
                    </button>

                    <button type="button"
                        class="btn btn-sm btn-outline-danger btn-desactivar"
                        data-id="${mesa.id}"
                        ${!mesa.active ? "disabled" : ""}>
                        Desactivar
                    </button>
                </td>
            `;

            tabla.appendChild(fila);
        });

        contador.textContent = filtradas.length + " registros";
    }

    // Preparar formulario para un nuevo registro
    function limpiarFormulario() {

        formulario.reset();

        campoId.value = "";
        campoAccion.value = "registrar";

        tituloFormulario.textContent = "Nuevo registro";
        modoFormulario.textContent = "Alta";
        botonRegistrar.textContent = "Registrar";

        ocultarMensaje();
    }

    // Cargar una mesa en el formulario para editarla
    function editarMesa(id) {

        const mesa = mesas.find(function (elemento) {
            return elemento.id === id;
        });

        if (!mesa) {
            return;
        }

        campoId.value = mesa.id;
        campoNombre.value = mesa.name;
        campoZona.value = mesa.zone;
        campoCapacidad.value = mesa.capacity;
        campoActivo.value = String(mesa.active);

        campoAccion.value = "editar";

        tituloFormulario.textContent = "Editar registro";
        modoFormulario.textContent = "Edición";
        botonRegistrar.textContent = "Guardar cambios";

        ocultarMensaje();

        formulario.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // Enviar una operación al Servlet
    async function enviarDatos(datos) {

        const respuesta = await fetch(endpoint, {

            method: "POST",

            headers: {
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
            },

            body: new URLSearchParams(datos)
        });

        if (!respuesta.ok) {

            if (respuesta.status === 401) {
                throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
            }

            const texto = await respuesta.text();

            throw new Error(texto || "No se pudo completar la operación.");
        }

        return await respuesta.json();
    }

    // Registrar o editar
    formulario.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        ocultarMensaje();

        const datos = {

            accion: campoAccion.value,
            id: campoId.value,
            nombre: campoNombre.value.trim(),
            zona: campoZona.value,
            capacidad: campoCapacidad.value,
            activo: campoActivo.value
        };

        try {

            const resultado = await enviarDatos(datos);

            if (!resultado.success) {
                throw new Error(resultado.message);
            }

            limpiarFormulario();

            await cargarMesas();

            mostrarMensaje(resultado.message, false);

        } catch (error) {

            console.error(error);
            mostrarMensaje(error.message, true);
        }
    });

    // Acciones de los botones de la tabla
    tabla.addEventListener("click", async function (evento) {

        const botonEditar = evento.target.closest(".btn-editar");
        const botonDesactivar = evento.target.closest(".btn-desactivar");

        if (botonEditar) {

            const id = Number(botonEditar.dataset.id);

            editarMesa(id);

            return;
        }

        if (botonDesactivar) {

            const id = Number(botonDesactivar.dataset.id);

            if (!confirm("¿Deseas desactivar esta mesa?")) {
                return;
            }

            try {

                const resultado = await enviarDatos({
                    accion: "desactivar",
                    id: id
                });

                if (!resultado.success) {
                    throw new Error(resultado.message);
                }

                await cargarMesas();

                mostrarMensaje(resultado.message, false);

            } catch (error) {

                console.error(error);
                mostrarMensaje(error.message, true);
            }
        }
    });

    // Botón limpiar / nuevo
    botonLimpiar.addEventListener("click", limpiarFormulario);

    // Búsqueda y filtro
    buscador.addEventListener("input", mostrarMesas);
    filtroEstado.addEventListener("change", mostrarMesas);

    // Carga inicial
    cargarMesas();

});

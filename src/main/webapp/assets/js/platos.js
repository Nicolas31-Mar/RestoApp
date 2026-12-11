
document.addEventListener("DOMContentLoaded", function () {

    const contexto = document.body.dataset.context;
    const endpoint = contexto + "/PlatoServlet";

    const formulario = document.getElementById("crud-form");
    const tabla = document.getElementById("crud-records");
    const campoId = document.getElementById("registro-id");
    const campoAccion = document.getElementById("accion");

    const campoNombre = document.getElementById("nombre");
    const campoCategoria = document.getElementById("categoria");
    const campoPrecio = document.getElementById("precio");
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

    let platos = [];

    // Mostrar mensajes
    function mostrarMensaje(mensaje, error) {

        mensajeError.textContent = mensaje;
        mensajeError.hidden = false;

        mensajeError.classList.toggle("alert-danger", error);
        mensajeError.classList.toggle("alert-success", !error);
    }

    // Ocultar mensajes
    function ocultarMensaje() {

        mensajeError.hidden = true;
        mensajeError.textContent = "";

    }

    // Escapar texto para evitar insertar HTML proporcionado por datos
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

    // Consultar platos al Servlet
    async function cargarPlatos() {

        try {

            const respuesta = await fetch(endpoint);

            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar los platos.");
            }

            platos = await respuesta.json();

            mostrarPlatos();

        } catch (error) {

            console.error(error);
            mostrarMensaje(error.message, true);
        }
    }

    // Mostrar platos en la tabla
    function mostrarPlatos() {

        const busqueda = buscador.value.toLowerCase().trim();
        const estado = filtroEstado.value;

        const filtrados = platos.filter(function (plato) {

            const coincideTexto =
                String(plato.id).includes(busqueda)
                || plato.name.toLowerCase().includes(busqueda);

            const coincideEstado =
                estado === ""
                || String(plato.active) === estado;

            return coincideTexto && coincideEstado;
        });

        tabla.innerHTML = "";

        if (filtrados.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        No se encontraron platos.
                    </td>
                </tr>
            `;

            contador.textContent = "0 registros";
            return;
        }

        filtrados.forEach(function (plato) {

            const fila = document.createElement("tr");

            const estadoTexto = plato.active ? "Activo" : "Inactivo";

            const estadoClase = plato.active
                ? "badge bg-success"
                : "badge bg-secondary";

            const precio = Number(plato.priceCents) / 100;

            fila.innerHTML = `
                <td>${plato.id}</td>

                <td>${escaparHTML(plato.name)}</td>

                <td>S/ ${precio.toFixed(2)}</td>

                <td>
                    <span class="${estadoClase}">
                        ${estadoTexto}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-editar"
                        data-id="${plato.id}">
                        Editar
                    </button>

                    <button type="button"
                        class="btn btn-sm btn-outline-danger btn-desactivar"
                        data-id="${plato.id}"
                        ${!plato.active ? "disabled" : ""}>
                        Desactivar
                    </button>
                </td>
            `;

            tabla.appendChild(fila);
        });

        contador.textContent = filtrados.length + " registros";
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

    // Cargar un plato en el formulario para editarlo
    function editarPlato(id) {

        const plato = platos.find(function (elemento) {
            return elemento.id === id;
        });

        if (!plato) {
            return;
        }

        campoId.value = plato.id;
        campoNombre.value = plato.name;
        campoCategoria.value = plato.category;

        campoPrecio.value =
            (Number(plato.priceCents) / 100).toFixed(2);

        campoActivo.value = String(plato.active);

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
                throw new Error(
                    "Tu sesión ha expirado. Inicia sesión nuevamente."
                );
            }

            const texto = await respuesta.text();

            throw new Error(
                texto || "No se pudo completar la operación."
            );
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
            categoria: campoCategoria.value,
            precio: campoPrecio.value,
            activo: campoActivo.value

        };

        try {

            const resultado = await enviarDatos(datos);

            if (!resultado.success) {
                throw new Error(resultado.message);
            }

            // Limpiar el formulario
            limpiarFormulario();

            // Actualizar el listado
            await cargarPlatos();

            // Mostrar confirmación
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

            editarPlato(id);

            return;
        }

        if (botonDesactivar) {

            const id = Number(botonDesactivar.dataset.id);

            if (!confirm("¿Deseas desactivar este plato?")) {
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

                await cargarPlatos();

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
    buscador.addEventListener("input", mostrarPlatos);

    filtroEstado.addEventListener("change", mostrarPlatos);

    // Carga inicial
    cargarPlatos();

});

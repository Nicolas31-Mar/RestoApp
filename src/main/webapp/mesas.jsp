<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>

<%
    String ruta = request.getContextPath();
    String pagina = "mesas";
    String titulo = "Mesas";
%>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title><%= titulo %> · restaurApp</title>

    <link rel="icon"
          href="<%= ruta %>/assets/img/logo.svg"
          type="image/svg+xml">

    <link rel="stylesheet"
          href="<%= ruta %>/assets/vendor/bootstrap/bootstrap.min.css">

    <link rel="stylesheet"
          href="<%= ruta %>/assets/css/estilos.css">
</head>

<body data-page="<%= pagina %>" data-context="<%= ruta %>">

    <a class="skip-link" href="#main">Saltar al contenido</a>

    <%@ include file="includes/menu.jspf" %>

    <div class="app-main">

        <%@ include file="includes/encabezado.jspf" %>

        <main class="page-content container-fluid" id="main" tabindex="-1">

            <div class="page-heading">
                <h1>Mesas</h1>
                <p>Registra, consulta, edita y desactiva desde esta misma pantalla.</p>
            </div>

            <div class="row g-4">

                <!-- FORMULARIO -->
                <div class="col-md-4">

                    <section class="card p-4 form-panel">

                        <div class="section-heading">
                            <h2 id="form-title">Nuevo registro</h2>
                            <span class="badge badge-neutral" id="form-mode">Alta</span>
                        </div>

                        <form action="<%= ruta %>/MesaServlet"
                              data-entity="mesas"
                              id="crud-form"
                              method="post">

                            <input id="registro-id"
                                   name="id"
                                   type="hidden">

                            <input type="hidden"
                                   id="accion"
                                   name="accion"
                                   value="registrar">

                            <!-- NOMBRE -->
                            <div class="field mb-3">

                                <label class="form-label" for="nombre">
                                    Nombre
                                </label>

                                <input class="form-control"
                                       id="nombre"
                                       maxlength="30"
                                       minlength="3"
                                       name="nombre"
                                       required
                                       type="text"
                                       value="">
                            </div>

                            <!-- ZONA -->
                            <div class="field mb-3">

                                <label class="form-label" for="zona">
                                    Zona
                                </label>

                                <select class="form-select"
                                        id="zona"
                                        name="zona"
                                        required>

                                    <option value="Salón principal">
                                        Salón principal
                                    </option>

                                    <option value="Terraza">
                                        Terraza
                                    </option>

                                </select>
                            </div>

                            <!-- CAPACIDAD -->
                            <div class="field mb-3">

                                <label class="form-label" for="capacidad">
                                    Capacidad
                                </label>

                                <input class="form-control"
                                       id="capacidad"
                                       max="20"
                                       min="1"
                                       name="capacidad"
                                       required
                                       step="1"
                                       type="number"
                                       value="">
                            </div>

                            <!-- ESTADO -->
                            <div class="field mb-3">

                                <label class="form-label" for="activo">
                                    Estado
                                </label>

                                <select class="form-select"
                                        id="activo"
                                        name="activo"
                                        required>

                                    <option value="true">Activo</option>
                                    <option value="false">Inactivo</option>

                                </select>
                            </div>

                            <!-- MENSAJES -->
                            <p class="form-error alert alert-danger"
                               hidden="hidden"
                               id="crud-error"
                               role="alert">
                            </p>

                            <!-- BOTONES -->
                            <div class="d-flex gap-2 flex-wrap mt-4">

                                <button class="btn btn-primary" type="submit">
                                    Registrar
                                </button>

                                <button class="btn btn-secondary"
                                        id="clear-form"
                                        type="button">
                                    Limpiar / Nuevo
                                </button>

                            </div>

                        </form>

                    </section>

                </div>

                <!-- LISTADO -->
                <div class="col-md-8">

                    <section aria-label="Listado de mesas"
                             class="card p-4 records-panel">

                        <!-- BÚSQUEDA Y FILTRO -->
                        <div class="row g-3 mb-4">

                            <div class="field col-8 mb-3">

                                <label class="form-label" for="search-records">
                                    Buscar registro
                                </label>

                                <input class="form-control"
                                       id="search-records"
                                       name="search-records"
                                       placeholder="Nombre o código"
                                       type="search">

                            </div>

                            <div class="field col-4 mb-3">

                                <label class="form-label" for="filter-active">
                                    Estado
                                </label>

                                <select class="form-select"
                                        id="filter-active"
                                        name="filter-active">

                                    <option value="">Todos</option>
                                    <option value="true">Activos</option>
                                    <option value="false">Inactivos</option>

                                </select>

                            </div>

                        </div>

                        <!-- ENCABEZADO DE TABLA -->
                        <div class="section-heading">

                            <h2>Registros del restaurante</h2>

                            <span class="muted" id="record-count"></span>

                        </div>

                        <!-- TABLA -->
                        <div class="table-scroll table-responsive">

                            <table class="table table-hover align-middle data-table">

                                <thead class="table-light">

                                    <tr>
                                        <th scope="col">Código</th>
                                        <th scope="col">Mesa</th>
                                        <th scope="col">Zona</th>
                                        <th scope="col">Capacidad</th>
                                        <th scope="col">Estado</th>
                                        <th scope="col">Acciones</th>
                                    </tr>

                                </thead>

                                <tbody id="crud-records"></tbody>

                            </table>

                        </div>

                        <p class="help-text">
                            Selecciona «Editar» para cargar los datos en el formulario.
                        </p>

                    </section>

                </div>

            </div>

            <p class="help-text">
                Nombre único y capacidad entre 1 y 20 personas.
                Los registros con historial se desactivan.
            </p>

        </main>

        <!-- PIE DE PÁGINA -->
        <footer class="page-footer">

            <span>restaurApp · Gestión del restaurante</span>

            <span>Gestión de mesas</span>

        </footer>

    </div>

    <%@ include file="includes/avisos.jspf" %>

    <!-- JAVASCRIPT -->
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>

    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>

    <script src="<%= ruta %>/assets/js/mesas.js"></script>

</body>
</html>

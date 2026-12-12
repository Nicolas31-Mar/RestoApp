<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "atencion-mesas";
    String titulo = "Atención de mesas";
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><%= titulo %> · restaurApp</title>
    <link rel="icon" href="<%= ruta %>/assets/img/logo.svg" type="image/svg+xml">
    <link rel="stylesheet" href="<%= ruta %>/assets/vendor/bootstrap/bootstrap.min.css">
    <link rel="stylesheet" href="<%= ruta %>/assets/css/estilos.css">
</head>

<body data-page="<%= pagina %>" data-context="<%= ruta %>">

    <a class="skip-link" href="#main">Saltar al contenido</a>

    <%@ include file="includes/menu.jspf" %>

    <div class="app-main">

        <%@ include file="includes/encabezado.jspf" %>

        <main class="page-content container-fluid" id="main" tabindex="-1">

            <div class="page-heading">
                <h1>Atención de mesas</h1>
                <p>Consulta la disponibilidad de las mesas y revisa sus pedidos activos.</p>
            </div>

            <div id="attention-notice" role="status" aria-live="polite"></div>

            <div class="toolbar">
                <div class="badge-row" id="table-summary"></div>

                <div class="field search-field mb-3">
                    <label class="form-label" for="search-tables">Buscar mesa</label>
                    <input
                        class="form-control"
                        id="search-tables"
                        name="search-tables"
                        placeholder="Número o zona"
                        type="search">
                </div>
            </div>

            <div class="row g-4">

                <div class="col-12 col-lg-8">
                    <section>
                        <div class="table-scroll table-responsive">
                            <table class="table table-hover align-middle data-table">
                                <thead class="table-light">
                                    <tr>
                                        <th scope="col">Mesa</th>
                                        <th scope="col">Capacidad</th>
                                        <th scope="col">Atención</th>
                                        <th scope="col">Pedido</th>
                                        <th scope="col">Acción</th>
                                    </tr>
                                </thead>

                                <tbody id="attention-tables">
                                    <tr>
                                        <td colspan="5" class="text-center">
                                            Cargando mesas...
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                <div class="col-12 col-lg-4">
                    <section
                        aria-live="polite"
                        class="panel detail-panel card"
                        id="table-detail">
                        <div class="card-body">
                            <h2 class="h5">Detalle de atención</h2>
                            <p class="text-muted">
                                Selecciona una mesa para consultar su información.
                            </p>
                        </div>
                    </section>
                </div>

            </div>

            <p class="help-text">
                Una mesa puede tener un solo pedido activo. Al completar el cobro,
                vuelve a estar disponible.
            </p>

        </main>

        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Atención de mesas</span>
        </footer>

    </div>

    <%@ include file="includes/avisos.jspf" %>

    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
    <script src="<%= ruta %>/assets/js/atencion.js?v=20261211-1"></script>

</body>
</html>
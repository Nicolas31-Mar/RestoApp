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
    <noscript><p class="alert alert-warning m-3">Activa JavaScript para utilizar la demostración.</p></noscript>
    <%@ include file="includes/menu.jspf" %>
    <div class="app-main">
        <%@ include file="includes/encabezado.jspf" %>
        <main class="page-content container-fluid" id="main" tabindex="-1">
            <div class="page-heading">
                <h1>Atención de mesas</h1>
                <p>Selecciona una mesa para iniciar o continuar un pedido.</p>
            </div>
            <div class="toolbar">
                <div class="badge-row" id="table-summary">
                </div>
                <div class="field search-field mb-3">
                    <label class="form-label" for="search-tables">Buscar mesa</label>
                    <input class="form-control" id="search-tables" name="search-tables" placeholder="Número o zona" type="search">
                </div>
            </div>
            <div class="row g-4">
                <div class="col-12 col-lg-8">
                    <section>
                        <!-- TABLA -->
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
                                <tbody id="attention-tables"></tbody>
                            </table>
                        </div>
                    </section>
                </div>
                <div class="col-12 col-lg-4">
                    <section aria-live="polite" class="panel detail-panel card" id="table-detail">
                    </section>
                </div>
            </div>
            <p class="help-text">Una mesa puede tener un solo pedido activo. Al cobrar, vuelve a estar disponible.</p>
        </main>
        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Datos de ejemplo guardados en este navegador</span>
        </footer>
    </div>

    <%@ include file="includes/avisos.jspf" %>
    <!-- JavaScript de la demostración: los datos aún se guardan en el navegador. -->
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/app.js"></script>
    <script src="<%= ruta %>/assets/js/pedidos.js"></script>
</body>
</html>

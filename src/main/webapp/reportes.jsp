<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "reportes";
    String titulo = "Reportes";
    String tipo = request.getParameter("tipo");
    if (!"productos".equals(tipo)) tipo = "ventas";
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
<body data-page="<%= pagina %>" data-context="<%= ruta %>" data-section="<%= tipo %>">
    <a class="skip-link" href="#main">Saltar al contenido</a>
    <noscript><p class="alert alert-warning m-3">Activa JavaScript para utilizar la demostración.</p></noscript>
    <%@ include file="includes/menu.jspf" %>
    <div class="app-main">
        <%@ include file="includes/encabezado.jspf" %>
        <main class="page-content container-fluid" id="main" tabindex="-1">
            <div class="page-heading">
                <h1>Reportes</h1>
                <p>Genera reportes de ventas y productos vendidos para el periodo que necesites.</p>
            </div>
            <nav class="nav nav-pills module-tabs mb-4" aria-label="Tipos de reporte">
                <a class="nav-link <%= tipo.equals("ventas") ? "active" : "" %>"
                   aria-current="<%= tipo.equals("ventas") ? "page" : "false" %>"
                   data-module-tab="ventas" href="<%= ruta %>/reportes.jsp?tipo=ventas">Ventas</a>
                <a class="nav-link <%= tipo.equals("productos") ? "active" : "" %>"
                   aria-current="<%= tipo.equals("productos") ? "page" : "false" %>"
                   data-module-tab="productos" href="<%= ruta %>/reportes.jsp?tipo=productos">Productos vendidos</a>
            </nav>
            <p class="print-only"><%= tipo.equals("ventas") ? "Reporte de ventas" : "Productos vendidos" %></p>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/reportes.jsp" class="row g-3 align-items-end mb-4 module-filter" id="filter-form" method="get">
                <input type="hidden" name="tipo" value="<%= tipo %>">
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="desde">Desde</label>
                    <input class="form-control" id="desde" name="desde" required="required" type="date" value="">
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="hasta">Hasta</label>
                    <input class="form-control" id="hasta" name="hasta" required="required" type="date" value="">
                </div>
                <div class="col-auto">
                    <button class="btn btn-primary" type="submit">Generar reporte</button>
                </div>
                <div class="col-auto">
                    <button class="btn btn-secondary" data-print="" type="button">Imprimir</button>
                </div>
            </form>
            <p class="form-error alert alert-danger" hidden="hidden" id="filter-error" role="alert"></p>
            <p class="report-period" id="report-period"></p>
            <% if (tipo.equals("ventas")) { %>
            <div class="stats-strip row g-4">
                <div class="col-12 col-sm-4">
                    <span>Total vendido</span>
                    <strong id="report-total">S/ 0.00</strong>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Pedidos pagados</span>
                    <strong id="report-count">0</strong>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Ticket promedio</span>
                    <strong id="report-average">S/ 0.00</strong>
                </div>
            </div>
            <!-- TABLA -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Método de pago</th>
                            <th scope="col">Pedidos pagados</th>
                            <th scope="col">Importe cobrado</th>
                        </tr>
                    </thead>
                    <tbody id="sales-report"></tbody>
                </table>
            </div>
            <% } else { %>
            <!-- TABLA -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Producto</th>
                            <th scope="col">Unidades vendidas</th>
                            <th scope="col">Precio promedio</th>
                            <th scope="col">Ingreso</th>
                        </tr>
                    </thead>
                    <tbody id="products-report"></tbody>
                </table>
            </div>
            <div class="consumption-total">
                <strong id="products-units">0 unidades vendidas</strong>
                <strong id="products-total">S/ 0.00</strong>
            </div>
            <p class="help-text">El ingreso coincide con el reporte de ventas del mismo periodo.</p>
            <% } %>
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

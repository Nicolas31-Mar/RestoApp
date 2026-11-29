<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "reporte-ventas";
    String titulo = "Reporte de ventas";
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
                <h1>Reporte de ventas</h1>
                <p>Resumen de pedidos pagados en el periodo seleccionado.</p>
            </div>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/reporte-ventas.jsp" class="row g-3 align-items-end mb-4" id="filter-form" method="get">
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
            <div class="page-actions">
                <a class="btn btn-secondary" href="<%= ruta %>/reporte-productos.jsp">
                    Ver productos más vendidos
                </a>
            </div>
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

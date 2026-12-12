<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%@ page import="java.util.List, servlet.ReporteVentasServlet.FilaVenta" %>
<%@ page import="servlet.ReporteProductosServlet.FilaProducto" %>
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
            <form action="<%= ruta %>/<%= tipo.equals("ventas") ? "ReporteVentas" : "ReporteProductos" %>"
                  class="row g-3 align-items-end mb-4 module-filter" id="filter-form" method="get">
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
                    <button class="btn btn-secondary" data-print="" type="button" disabled="disabled">Imprimir</button>
                </div>
            </form>

            <p class="form-error alert alert-danger" hidden="hidden" id="filter-error" role="alert"></p>
            <p class="report-period" id="report-period"></p>

            <% if (tipo.equals("ventas")) { %>
            <div class="stats-strip row g-4">
                <div class="col-12 col-sm-4">
                    <span>Total vendido</span>
                    <strong id="report-total">S/ ${empty totalVentas ? '0.00' : totalVentas}</strong>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Pedidos pagados</span>
                    <strong id="report-count">${empty cantidadVentas ? '0' : cantidadVentas}</strong>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Ticket promedio</span>
                    <strong id="report-average">S/ ${empty promedioVentas ? '0.00' : promedioVentas}</strong>
                </div>
            </div>

            <!-- TABLA DE VENTAS -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Método de pago</th>
                            <th scope="col">Pedidos pagados</th>
                            <th scope="col">Importe cobrado</th>
                        </tr>
                    </thead>
                    <tbody id="sales-report">
                        <%
                            List<?> filasVentas = (List<?>) request.getAttribute("filasVentas");
                            if (filasVentas != null && filasVentas.isEmpty()) {
                        %>
                        <tr>
                            <td colspan="3">No se encontraron cobros en ese periodo.</td>
                        </tr>
                        <%
                            } else if (filasVentas != null) {
                                for (Object datoVenta : filasVentas) {
                                    FilaVenta filaVenta = (FilaVenta) datoVenta;
                        %>
                        <tr>
                            <td><%= filaVenta.metodo().replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") %></td>
                            <td><%= filaVenta.pedidos() %></td>
                            <td>S/ <%= filaVenta.importe().toPlainString() %></td>
                        </tr>
                        <%
                                }
                            }
                        %>
                    </tbody>
                </table>
            </div>

            <% } else { %>
            <!-- TABLA DE PRODUCTOS -->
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
                    <tbody id="products-report">
                        <%
                            List<?> filasProductos = (List<?>) request.getAttribute("filasProductos");
                            if (filasProductos != null && filasProductos.isEmpty()) {
                        %>
                        <tr>
                            <td colspan="4">No hubo productos vendidos en ese periodo.</td>
                        </tr>
                        <%
                            } else if (filasProductos != null) {
                                for (Object datoProducto : filasProductos) {
                                    FilaProducto producto = (FilaProducto) datoProducto;
                        %>
                        <tr>
                            <td><%= producto.nombre().replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") %></td>
                            <td><%= producto.unidades() %></td>
                            <td>S/ <%= producto.precioPromedio().toPlainString() %></td>
                            <td>S/ <%= producto.ingreso().toPlainString() %></td>
                        </tr>
                        <%
                                }
                            }
                        %>
                    </tbody>
                </table>
            </div>
            <div class="consumption-total">
                <strong id="products-units">${empty unidadesProductos ? 0 : unidadesProductos} unidades vendidas</strong>
                <strong id="products-total">S/ ${empty totalProductos ? '0.00' : totalProductos}</strong>
            </div>
            <p class="help-text">El ingreso coincide con el reporte de ventas del mismo periodo.</p>
            <% } %>
        </main>

        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Acciones pendientes de habilitación</span>
        </footer>
    </div>

    <%@ include file="includes/avisos.jspf" %>
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
</body>
</html>
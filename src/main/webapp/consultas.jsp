<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%@ page import="java.util.List, entidades.PedidoVista" %>
<%
    String ruta = request.getContextPath();
    String pagina = "consultas";
    String titulo = "Consultas";
    String tipo = request.getParameter("tipo");
    if (!"consumo".equals(tipo)) tipo = "pedidos";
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
                <h1>Consultas</h1>
                <p>Consulta los pedidos y revisa el consumo de cada mesa desde un mismo módulo.</p>
            </div>
           <% if ("consumo".equals(tipo)) { %>
    <div class="alert alert-info" role="status">
        La consulta de consumo por mesa todavía no está habilitada.
    </div>
<% } %>
            <nav class="nav nav-pills module-tabs mb-4" aria-label="Tipos de consulta">
                <a class="nav-link <%= tipo.equals("pedidos") ? "active" : "" %>"
                   aria-current="<%= tipo.equals("pedidos") ? "page" : "false" %>"
                   data-module-tab="pedidos" href="<%= ruta %>/consultas.jsp?tipo=pedidos">Pedidos</a>
                <a class="nav-link <%= tipo.equals("consumo") ? "active" : "" %>"
                   aria-current="<%= tipo.equals("consumo") ? "page" : "false" %>"
                   data-module-tab="consumo" href="<%= ruta %>/consultas.jsp?tipo=consumo">Consumo por mesa</a>
            </nav>
            <% if (tipo.equals("pedidos")) { %>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/ConsultaPedidos" class="row g-3 align-items-end mb-4 module-filter" id="filter-form" method="get" >
                <input type="hidden" name="tipo" value="pedidos">
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="desde">Desde</label>
                    <input class="form-control" id="desde" name="desde" required="required" type="date" value="">
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="hasta">Hasta</label>
                    <input class="form-control" id="hasta" name="hasta" required="required" type="date" value="">
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="mesa">Mesa</label>
                    <select class="form-select" id="mesa" name="mesa">
                        <option value="">Todas las mesas</option>
                    </select>
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="estado">Estado</label>
                    <select class="form-select" id="estado" name="estado">
                        <option value="">Todos</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="En preparación">En preparación</option>
                        <option value="Listo">Listo</option>
                        <option value="Entregado">Entregado</option>
                        <option value="Pagado">Pagado</option>
                    </select>
                </div>
                <div class="col-auto">
                  <button class="btn btn-primary" type="submit">Consultar</button>
                </div>
            </form>
            <p class="form-error alert alert-danger" hidden="hidden" id="filter-error" role="alert"></p>
            <div class="section-heading">
                <h2>Resultados</h2>
                <span class="muted" id="query-count"></span>
            </div>
            <!-- TABLA -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Pedido</th>
                            <th scope="col">Fecha y hora</th>
                            <th scope="col">Mesa</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Importe</th>
                            <th scope="col">Acción</th>
                        </tr>
                    </thead>
                    <tbody id="query-orders">
    <%
        List<?> pedidosConsulta = (List<?>) request.getAttribute("pedidos");
        if (pedidosConsulta != null && pedidosConsulta.isEmpty()) {
    %>
        <tr>
            <td colspan="6">No se encontraron pedidos con esos filtros.</td>
        </tr>
    <%
        } else if (pedidosConsulta != null) {
            for (Object fila : pedidosConsulta) {
                PedidoVista pedido = (PedidoVista) fila;
    %>
        <tr>
            <td><%= pedido.getId() %></td>
            <td><%= pedido.getFecha().format(
                java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) %></td>
            <td><%= pedido.getNombreMesa().replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") %></td>
            <td><%= pedido.getEstado().replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") %></td>
            <td>S/ <%= pedido.getTotal().toPlainString() %></td>
            <td>—</td>
        </tr>
    <%
            }
        }
    %>
</tbody>
                </table>
            </div>
            <% } else { %>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/consultas.jsp" class="row g-3 align-items-end mb-4 module-filter" id="consumption-form" method="get">
                <input type="hidden" name="tipo" value="consumo">
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="consume-table">Mesa</label>
                    <select class="form-select" id="consume-table" name="consume-table"></select>
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="consume-order">Pedido</label>
                    <select class="form-select" id="consume-order" name="consume-order"></select>
                </div>
                <div class="col-auto">
                    <button class="btn btn-primary" type="submit" disabled="disabled">Consultar consumo</button>
                </div>
            </form>
            <div id="consumption-content">
                <div class="section-heading">
                    <h2 id="consumption-title"></h2>
                    <span id="consumption-status"></span>
                </div>
                <!-- TABLA -->
                <div class="table-scroll table-responsive">
                    <table class="table table-hover align-middle data-table">
                        <thead class="table-light">
                            <tr>
                                <th scope="col">Producto</th>
                                <th scope="col">Cantidad</th>
                                <th scope="col">Precio unitario</th>
                                <th scope="col">Importe</th>
                            </tr>
                        </thead>
                        <tbody id="consumption-lines"></tbody>
                    </table>
                </div>
                <div class="consumption-total">
                    <strong>Total del consumo</strong>
                    <strong id="consumption-total">
                    </strong>
                </div>
                <p class="help-text" id="consumption-note"></p>
            </div>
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

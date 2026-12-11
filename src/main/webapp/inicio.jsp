<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%@ page import="java.math.BigDecimal" %>
<%@ page import="java.util.ArrayList" %>
<%@ page import="entidades.Pedido" %>

<%
    String ruta = request.getContextPath();
    String pagina = "inicio";
    String titulo = "Inicio";

    if (request.getAttribute("pedidosActivos") == null) {
        response.sendRedirect(ruta + "/InicioServlet");
        return;
    }

    BigDecimal ventasDia =
        (BigDecimal) request.getAttribute("ventasDia");

    int pagosDia =
        (Integer) request.getAttribute("pagosDia");

    int mesasEnAtencion =
        (Integer) request.getAttribute("mesasEnAtencion");

    int mesasDisponibles =
        (Integer) request.getAttribute("mesasDisponibles");

    int pendientes =
        (Integer) request.getAttribute("pendientes");

    int enPreparacion =
        (Integer) request.getAttribute("enPreparacion");

    int listos =
        (Integer) request.getAttribute("listos");

    int pedidosCocina =
        (Integer) request.getAttribute("pedidosCocina");

    String fechaHoy =
        (String) request.getAttribute("fechaHoy");

    ArrayList<Pedido> pedidosActivos =
        (ArrayList<Pedido>) request.getAttribute("pedidosActivos");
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
                <h1>Inicio</h1>
                <p>Lo esencial para comenzar el servicio de hoy.</p>
            </div>
            <div class="section-heading">
                <h2>Resumen del servicio</h2>
                <span class="muted" id="today-label"><%= fechaHoy %></span>
            </div>
            <div class="stats-strip row g-4">
                <div class="col-12 col-sm-4">
                    <span>Ventas cobradas hoy</span>
                    <strong id="home-sales">S/ <%= ventasDia.setScale(2) %></strong>
                    <small id="home-paid">
                        <%= pagosDia %> pedidos pagados
                    </small>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Mesas en atención</span>
                    <strong id="home-tables"><%= mesasEnAtencion %></strong>
                    <small id="home-free">
                        <%= mesasDisponibles %> mesas disponibles
                    </small>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Pedidos en cocina</span>
                    <strong id="home-kitchen"><%= pedidosCocina %></strong>
                    <small id="home-kitchen-detail">
                        <%= pendientes %> pendientes ·
                        <%= enPreparacion %> en preparación ·
                        <%= listos %> listos
                    </small>
                </div>
            </div>
            <div class="section-heading">
                <h2>Continúa el servicio</h2>
                <a class="btn btn-primary" href="<%= ruta %>/atencion-mesas.jsp">
                    Ir a atención de mesas
                    <svg aria-hidden="true" class="icon">
                        <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                        </use>
                    </svg>
                </a>
            </div>
            <!-- TABLA -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Pedido</th>
                            <th scope="col">Mesa</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Total</th>
                            <th scope="col">Acción</th>
                        </tr>
                    </thead>
                    <tbody id="home-orders">
                        <% if (pedidosActivos.isEmpty()) { %>
                            <tr>
                                <td colspan="5" class="text-center py-4">
                                    No hay pedidos en atención.
                                </td>
                            </tr>
                        <% } else { %>
                            <% for (Pedido pedido : pedidosActivos) {

                                String nombreMesa = pedido.getNombreMesa()
                                    .replace("&", "&amp;")
                                    .replace("<", "&lt;")
                                    .replace(">", "&gt;");

                                String estado = pedido.getEstado()
                                    .replace("&", "&amp;")
                                    .replace("<", "&lt;")
                                    .replace(">", "&gt;");

                                boolean entregado =
                                    "Entregado".equals(pedido.getEstado());

                                String destino = entregado
                                    ? ruta + "/PagoServlet?idPedido=" + pedido.getId()
                                    : ruta + "/cocina.jsp";
                            %>
                                <tr>
                                    <td>Pedido #<%= pedido.getId() %></td>
                                    <td><%= nombreMesa %></td>
                                    <td>
                                        <span class="badge badge-neutral">
                                            <%= estado %>
                                        </span>
                                    </td>
                                    <td class="numeric">
                                        S/ <%= pedido.getTotal().setScale(2) %>
                                    </td>
                                    <td>
                                        <a class="btn btn-secondary btn-sm"
                                           href="<%= destino %>">
                                            <%= entregado ? "Cobrar" : "Ver cocina" %>
                                        </a>
                                    </td>
                                </tr>
                            <% } %>
                        <% } %>
                    </tbody>
                </table>
            </div>
            <section class="quick-actions">
                <h2>¿Qué necesitas hacer?</h2>
                <div class="button-row">
                    <a class="btn btn-primary" href="<%= ruta %>/pedido.jsp">
                        Registrar pedido
                        <svg aria-hidden="true" class="icon">
                            <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                            </use>
                        </svg>
                    </a>
                    <a class="btn btn-secondary" href="<%= ruta %>/cocina.jsp">
                        Ver cocina
                        <svg aria-hidden="true" class="icon">
                            <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                            </use>
                        </svg>
                    </a>
                    <a class="btn btn-secondary" href="<%= ruta %>/PagoServlet">
                        Cobrar pedido
                        <svg aria-hidden="true" class="icon">
                            <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                            </use>
                        </svg>
                    </a>
                </div>
            </section>
        </main>
        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Información consultada en MySQL</span>
        </footer>
    </div>

    <%@ include file="includes/avisos.jspf" %>
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
</body>
</html>

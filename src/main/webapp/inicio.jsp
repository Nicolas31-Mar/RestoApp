<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "inicio";
    String titulo = "Inicio";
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
                <h1>Inicio</h1>
                <p>Lo esencial para comenzar el servicio de hoy.</p>
            </div>
            <div class="section-heading">
                <h2>Turno de almuerzo</h2>
                <span class="muted" id="today-label"></span>
            </div>
            <div class="stats-strip row g-4">
                <div class="col-12 col-sm-4">
                    <span>Ventas cobradas</span>
                    <strong id="home-sales">S/ 0.00</strong>
                    <small id="home-paid">
                    </small>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Mesas en atención</span>
                    <strong id="home-tables">0</strong>
                    <small id="home-free">
                    </small>
                </div>
                <div class="col-12 col-sm-4">
                    <span>Pedidos en cocina</span>
                    <strong id="home-kitchen">0</strong>
                    <small id="home-kitchen-detail">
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
                    <tbody id="home-orders"></tbody>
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
                    <a class="btn btn-secondary" href="<%= ruta %>/cobro.jsp">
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

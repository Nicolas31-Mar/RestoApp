<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "consulta-consumo";
    String titulo = "Consulta de consumo por mesa";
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
                <h1>Consulta de consumo por mesa</h1>
                <p>Revisa los productos y el importe de un pedido.</p>
            </div>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/consulta-consumo.jsp" class="row g-3 align-items-end mb-4" id="consumption-form" method="get">
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="consume-table">Mesa</label>
                    <select class="form-select" id="consume-table" name="consume-table"></select>
                </div>
                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="consume-order">Pedido</label>
                    <select class="form-select" id="consume-order" name="consume-order"></select>
                </div>
                <div class="col-auto">
                    <button class="btn btn-primary" type="submit">Consultar consumo</button>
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
            <div class="page-actions">
                <a class="btn btn-secondary" href="<%= ruta %>/consulta-pedidos.jsp">
                    Volver a pedidos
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

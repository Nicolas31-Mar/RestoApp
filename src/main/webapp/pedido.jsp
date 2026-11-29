<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "pedido";
    String titulo = "Registrar y revisar pedido";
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
                <h1>Registrar y revisar pedido</h1>
                <p>Agrega productos y revisa el consumo antes de enviarlo a cocina.</p>
            </div>
            <div class="notice notice-info alert alert-info" hidden="hidden" id="order-notice">
            </div>
            <!-- FORMULARIO -->
            <form action="<%= ruta %>/pedido.jsp" class="row g-3 align-items-end mb-4" id="add-item-form" method="post">
                <div class="field col-12 col-md-6 col-xl-2 mb-3">
                    <label class="form-label" for="order-table">Mesa</label>
                    <select class="form-select" id="order-table" name="order-table" required="required"></select>
                </div>
                <div class="field product-field col-12 col-md-6 col-xl-4 mb-3">
                    <label class="form-label" for="product">Producto</label>
                    <select class="form-select" id="product" name="product" required="required"></select>
                </div>
                <div class="field col-12 col-md-6 col-xl-2 mb-3">
                    <label class="form-label" for="quantity">Cantidad</label>
                    <input class="form-control" id="quantity" max="99" min="1" name="quantity" required="required" step="1" type="number" value="1">
                </div>
                <div class="col-auto">
                    <button class="btn btn-primary" id="add-item" type="submit">Agregar</button>
                </div>
                <div class="col-auto">
                    <a class="btn btn-secondary" href="<%= ruta %>/atencion-mesas.jsp">
                        Volver a mesas
                    </a>
                </div>
            </form>
            <div class="section-heading">
                <h2>Detalle del pedido</h2>
                <span class="muted" id="order-units"></span>
            </div>
            <!-- TABLA -->
            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Producto</th>
                            <th scope="col">Precio unitario</th>
                            <th scope="col">Cantidad</th>
                            <th scope="col">Importe</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="order-lines"></tbody>
                </table>
            </div>
            <div class="order-bottom row g-4">
                <div class="field col-12 col-lg-7 mb-3">
                    <label class="form-label" for="order-note">Nota para cocina</label>
                    <textarea class="form-control" id="order-note" maxlength="250" name="order-note" placeholder="Ejemplo: una porción sin cebolla" rows="3">
        </textarea>
                </div>
                <div class="total-block col-12 col-lg-5">
                    <span>Total del pedido</span>
                    <strong id="order-total">S/ 0.00</strong>
                    <button class="btn btn-primary" id="save-order" type="button">
                        Guardar y enviar a cocina
                        <svg aria-hidden="true" class="icon">
                            <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                            </use>
                        </svg>
                    </button>
                </div>
            </div>
            <p class="form-error alert alert-danger" hidden="hidden" id="order-error" role="alert"></p>
            <p class="help-text">Precios en soles · IGV incluido. Las cantidades pueden modificarse antes de enviar el pedido.</p>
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

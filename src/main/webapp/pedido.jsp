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

    <%@ include file="includes/menu.jspf" %>

    <div class="app-main">

        <%@ include file="includes/encabezado.jspf" %>

        <main class="page-content container-fluid" id="main" tabindex="-1">

            <div class="page-heading">
                <h1>Registrar pedido</h1>
                <p>Selecciona una mesa, agrega productos y registra el pedido.</p>
            </div>

            <div id="order-notice" class="alert" hidden></div>

            <form id="add-item-form" class="row g-3 align-items-end mb-4">

                <div class="field col-12 col-md-6 col-xl-3 mb-3">
                    <label class="form-label" for="order-table">Mesa</label>
                    <select class="form-select" id="order-table" required>
                        <option value="">Cargando mesas...</option>
                    </select>
                </div>

                <div class="field col-12 col-md-6 col-xl-4 mb-3">
                    <label class="form-label" for="product">Producto</label>
                    <select class="form-select" id="product" required>
                        <option value="">Cargando platos...</option>
                    </select>
                </div>

                <div class="field col-12 col-md-6 col-xl-2 mb-3">
                    <label class="form-label" for="quantity">Cantidad</label>
                    <input class="form-control" id="quantity"
                        type="number" min="1" max="99" step="1" value="1" required>
                </div>

                <div class="col-auto mb-3">
                    <button class="btn btn-primary" id="add-item" type="submit" disabled>
                        Agregar
                    </button>
                </div>

                <div class="col-auto mb-3">
                    <a class="btn btn-secondary" href="<%= ruta %>/atencion-mesas.jsp">
                        Volver a mesas
                    </a>
                </div>

            </form>

            <div class="section-heading">
                <h2>Detalle del pedido</h2>
                <span class="muted" id="order-units">0 productos</span>
            </div>

            <div class="table-scroll table-responsive">
                <table class="table table-hover align-middle data-table">
                    <thead class="table-light">
                        <tr>
                            <th>Producto</th>
                            <th>Precio unitario</th>
                            <th>Cantidad</th>
                            <th>Importe</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="order-lines">
                        <tr>
                            <td colspan="5" class="text-center">
                                Agrega productos al pedido.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="order-bottom row g-4">

                <div class="field col-12 col-lg-7 mb-3">
                    <label class="form-label" for="order-note">
                        Nota para cocina
                    </label>
                    <textarea class="form-control" id="order-note"
                        maxlength="250"
                        placeholder="Ejemplo: una porción sin cebolla"
                        rows="3"></textarea>
                </div>

                <div class="total-block col-12 col-lg-5">
                    <span>Total del pedido</span>
                    <strong id="order-total">S/ 0.00</strong>

                    <button class="btn btn-primary" id="save-order"
                        type="button" disabled>
                        Guardar pedido
                    </button>
                </div>

            </div>

            <p class="form-error alert alert-danger" id="order-error"
                role="alert" hidden></p>

        </main>

        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Registro de pedidos</span>
        </footer>

    </div>

    <%@ include file="includes/avisos.jspf" %>

    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261211-1"></script>
    <script src="<%= ruta %>/assets/js/pedido.js?v=20261211-1"></script>

</body>
</html>
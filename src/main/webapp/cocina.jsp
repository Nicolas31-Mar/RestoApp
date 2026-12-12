<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "cocina";
    String titulo = "Cocina y entrega";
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
                <h1>Cocina y entrega</h1>
                <p>Consulta los pedidos y actualiza su estado durante la atención.</p>
            </div>

            <div id="kitchen-notice" class="alert" hidden></div>

            <div class="toolbar">

                <div class="badge-row" id="kitchen-summary"></div>

                <div class="field mb-3">
                    <label class="form-label" for="kitchen-filter">
                        Mostrar
                    </label>

                    <select class="form-select" id="kitchen-filter">
                        <option value="">Todos los activos</option>
                        <option value="Pendiente">Pendientes</option>
                        <option value="En preparación">En preparación</option>
                        <option value="Listo">Listos</option>
                        <option value="Entregado">Entregados</option>
                    </select>
                </div>

            </div>

            <div class="table-scroll table-responsive">

                <table class="table table-hover align-middle data-table">

                    <thead class="table-light">
                        <tr>
                            <th>Pedido</th>
                            <th>Mesa</th>
                            <th>Hora</th>
                            <th>Estado</th>
                            <th>Total</th>
                            <th>Acción</th>
                        </tr>
                    </thead>

                    <tbody id="kitchen-orders">
                        <tr>
                            <td colspan="6" class="text-center">
                                Cargando pedidos...
                            </td>
                        </tr>
                    </tbody>

                </table>

            </div>

            <section aria-live="polite"
                class="panel kitchen-detail card"
                id="kitchen-detail">

                <div class="card-body">
                    <p class="text-muted">
                        Selecciona un pedido para consultar sus productos.
                    </p>
                </div>

            </section>

            <p class="help-text">
                Estados: Pendiente → En preparación → Listo → Entregado.
            </p>

        </main>

        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Gestión de cocina y entrega</span>
        </footer>

    </div>

    <%@ include file="includes/avisos.jspf" %>

    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261211-1"></script>
    <script src="<%= ruta %>/assets/js/cocina.js?v=20261211-1"></script>

</body>
</html>
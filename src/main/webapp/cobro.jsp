<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "cobro";
    String titulo = "Cobrar pedido";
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
                <h1>Cobrar pedido</h1>
                <p>Revisa el consumo entregado y registra el pago para cerrar la atención.</p>
            </div>
            <div class="toolbar">
                <div class="field mb-3">
                    <label class="form-label" for="payment-order">Pedido para cobrar</label>
                    <select class="form-select" id="payment-order" name="payment-order"></select>
                </div>
                <span class="badge badge-success" id="payment-state">Entregado</span>
            </div>
            <div class="empty-state" hidden="hidden" id="payment-empty">
                <h2>No hay pedidos listos para cobrar</h2>
                <p>Primero confirma la entrega del pedido desde cocina.</p>
                <a class="btn btn-primary" href="<%= ruta %>/cocina.jsp">
                    Ir a cocina
                </a>
            </div>
            <div class="notice notice-success alert alert-success" hidden="hidden" id="payment-success" role="status">
            </div>
            <div class="row g-4" id="payment-content">
                <div class="col-12 col-lg-8">
                    <section>
                        <h2 class="section-title" id="payment-title"></h2>
                        <!-- TABLA -->
                        <div class="table-scroll table-responsive">
                            <table class="table table-hover align-middle data-table">
                                <thead class="table-light">
                                    <tr>
                                        <th scope="col">Producto</th>
                                        <th scope="col">Cant.</th>
                                        <th scope="col">Unitario</th>
                                        <th scope="col">Importe</th>
                                    </tr>
                                </thead>
                                <tbody id="payment-lines"></tbody>
                            </table>
                        </div>
                        <dl class="bill-totals">
                            <div>
                                <dt>Subtotal sin IGV</dt>
                                <dd id="payment-subtotal">
                                </dd>
                            </div>
                            <div>
                                <dt>IGV incluido (18 %)</dt>
                                <dd id="payment-tax">
                                </dd>
                            </div>
                            <div class="bill-total">
                                <dt>Total a pagar</dt>
                                <dd id="payment-total">
                                </dd>
                            </div>
                        </dl>
                        <p class="help-text">Comprobante interno del restaurante.</p>
                    </section>
                </div>
                <div class="col-12 col-lg-4">
                    <section class="panel payment-form card">
                        <h2>Registrar pago</h2>
                        <!-- FORMULARIO -->
                        <form action="<%= ruta %>/cobro.jsp" id="payment-form" method="post">
                            <div class="field mb-3">
                                <label class="form-label" for="payment-method">Método de pago</label>
                                <select class="form-select" id="payment-method" name="payment-method">
                                    <option value="Efectivo">Efectivo</option>
                                    <option value="Tarjeta">Tarjeta</option>
                                </select>
                            </div>
                            <div id="received-field">
                                <div class="field mb-3">
                                    <label class="form-label" for="received">Efectivo recibido (S/)</label>
                                    <input class="form-control" id="received" inputmode="decimal" max="999999" min="0" name="received" step="0.01" type="number" value="">
                                </div>
                            </div>
                            <div class="change-box">
                                <span id="change-label">Vuelto</span>
                                <strong id="payment-change">S/ 0.00</strong>
                            </div>
                            <p class="form-error alert alert-danger" hidden="hidden" id="payment-error" role="alert"></p>
                            <button class="btn btn-primary btn-block" id="confirm-payment" type="submit">
                                Registrar pago
                                <svg aria-hidden="true" class="icon">
                                    <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                                    </use>
                                </svg>
                            </button>
                            <a class="btn btn-secondary btn-block" href="<%= ruta %>/atencion-mesas.jsp">
                                Volver a mesas
                            </a>
                            <p class="help-text">Al confirmar, el pedido queda pagado y la mesa vuelve a estar disponible.</p>
                        </form>
                    </section>
                </div>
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

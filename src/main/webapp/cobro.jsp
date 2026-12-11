<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>

<%@ page import="java.util.ArrayList" %>
<%@ page import="java.math.BigDecimal" %>
<%@ page import="java.math.RoundingMode" %>
<%@ page import="entidades.Pedido" %>
<%@ page import="entidades.DetallePedido" %>

<%
    String ruta = request.getContextPath();
    String pagina = "cobro";
    String titulo = "Cobrar pedido";

    if (request.getAttribute("pedidos") == null) {
        response.sendRedirect(ruta + "/PagoServlet");
        return;
    }

    ArrayList<Pedido> pedidos =
        (ArrayList<Pedido>) request.getAttribute("pedidos");

    Pedido pedidoSeleccionado =
        (Pedido) request.getAttribute("pedidoSeleccionado");

    ArrayList<DetallePedido> detalles =
        (ArrayList<DetallePedido>) request.getAttribute("detalles");

    BigDecimal total =
        (BigDecimal) request.getAttribute("total");

    BigDecimal subtotal = total.divide(
        new BigDecimal("1.18"), 2, RoundingMode.HALF_UP);

    BigDecimal igv = total.subtract(subtotal);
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
                <h1>Cobrar pedido</h1>
                <p>Revisa el consumo entregado y registra el pago para cerrar la atención.</p>
            </div>
            <div class="toolbar">
                <% if (pedidos.isEmpty()) { %>

    				<div class="empty-state" id="payment-empty">
        				<h2>No hay pedidos listos para cobrar</h2>
        				<p>Primero confirma la entrega del pedido desde cocina.</p>

        				<a class="btn btn-primary" href="<%= ruta %>/cocina.jsp">
            				Ir a cocina
        				</a>
    				</div>

				<% } else { %>

    				<form action="<%= ruta %>/PagoServlet"
          				method="get"
          				class="toolbar">

        				<div class="field mb-3">
            				<label class="form-label" for="payment-order">
                				Pedido para cobrar
            				</label>

            				<select class="form-select"
                    				id="payment-order"
                    				name="idPedido">

                				<% for (Pedido pedido : pedidos) { %>

                    				<option value="<%= pedido.getId() %>"
                        				<%= pedidoSeleccionado != null
                            				&& pedidoSeleccionado.getId() == pedido.getId()
                            				? "selected" : "" %>>

                        				Pedido #<%= pedido.getId() %>

                    				</option>

                				<% } %>

            				</select>
        				</div>

        				<button class="btn btn-primary" type="submit">
            				Ver pedido
        				</button>

    				</form>

				<% } %>
            </div>
            <% if (request.getAttribute("mensaje") != null) { %>
                <div class="alert alert-danger" role="alert">
                    <%= request.getAttribute("mensaje") %>
                </div>
            <% } %>

            <% if (request.getAttribute("exito") != null) { %>
                <div class="alert alert-success" role="status">
                    <%= request.getAttribute("exito") %>
                </div>
            <% } %>
            <% if (pedidoSeleccionado != null) { %>
            <div class="row g-4" id="payment-content">
                <div class="col-12 col-lg-8">
                    <section>
                        <h2 class="section-title" id="payment-title">
    						<%= pedidoSeleccionado != null
        						? "Pedido #" + pedidoSeleccionado.getId()
        						: "Detalle del pedido" %>
						</h2>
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
                                <tbody id="payment-lines">

    								<% for (DetallePedido detalle : detalles) {

        								BigDecimal importe = detalle.getPrecioUnitario()
            								.multiply(BigDecimal.valueOf(detalle.getCantidad()));

        								String nombrePlato = detalle.getNombrePlato()
            								.replace("&", "&amp;")
            								.replace("<", "&lt;")
            								.replace(">", "&gt;");
    								%>

        								<tr>
            								<td><%= nombrePlato %></td>

            								<td><%= detalle.getCantidad() %></td>

            								<td>
                								S/ <%= detalle.getPrecioUnitario().setScale(2) %>
            								</td>

            								<td>
                								S/ <%= importe.setScale(2) %>
            								</td>
        								</tr>

    								<% } %>

								</tbody>
                            </table>
                        </div>
                        <dl class="bill-totals">
                            <div>
                                <dt>Subtotal sin IGV</dt>
                                <dd id="payment-subtotal">
                                    S/ <%= subtotal %>
                                </dd>
                            </div>
                            <div>
                                <dt>IGV incluido (18 %)</dt>
                                <dd id="payment-tax">
                                    S/ <%= igv.setScale(2) %>
                                </dd>
                            </div>
                            <div class="bill-total">
                                <dt>Total a pagar</dt>
                                <dd id="payment-total">
                                    S/ <%= total.setScale(2) %>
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
                        <form action="<%= ruta %>/PagoServlet"
                              id="payment-form"
                              method="post"
                              data-total="<%= total.toPlainString() %>">

                            <input type="hidden"
                                   name="idPedido"
                                   value="<%= pedidoSeleccionado.getId() %>">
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
            <% } %>
        </main>
        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Cobros registrados en MySQL</span>
        </footer>
    </div>

    <%@ include file="includes/avisos.jspf" %>
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
    <script src="<%= ruta %>/assets/js/cobro.js"></script>
</body>
</html>

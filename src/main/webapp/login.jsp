<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%
    String ruta = request.getContextPath();
    String pagina = "login";
    String titulo = "Iniciar sesión";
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
        <main class="login-layout" id="main">
            <section class="login-brand">
                <a class="brand" href="<%= ruta %>/login.jsp">
                    restaur<span>App</span>
                </a>
                <p class="brand-caption">Gestión del restaurante</p>
                <div class="login-message">
                    <span class="brand-rule"></span>
                    <h1>
                        Todo listo para
                        <br>
                        <span>un buen servicio.</span>
                    </h1>
                    <p>
                        Mesas, pedidos y cobros,
                        <br>
                        en un mismo lugar.
                    </p>
                </div>
                <div class="login-brand-footer">
                    <strong>Una herramienta para tu equipo.</strong>
                    <p>Acceso exclusivo para el personal.</p>
                </div>
            </section>
            <section class="login-panel">
                <div class="login-box">
                    <h2>Bienvenido de nuevo</h2>
                    <p>Ingresa para comenzar el servicio.</p>
                    
                    
                    <form action="<%= request.getContextPath() %>/LoginServlet" id="login-form" method="post">
                    
                    	<% if (request.getAttribute("mensaje") != null) { %>

    						<div class="alert alert-danger" role="alert">
    						    <%= request.getAttribute("mensaje") %>
    						</div>

						<% } %>
						
                        <div class="field mb-3">
                            <label class="form-label" for="email">Correo electrónico</label>
                            <input autocomplete="username" class="form-control" id="email" maxlength="120" name="email" required="required" type="email" placeholder="Ingresa tu correo">
                        </div>
                        <div class="field mb-3">
                            <label class="form-label" for="password">Contraseña</label>
                            <input autocomplete="current-password" class="form-control" id="password" minlength="8" name="password" placeholder="Ingresa tu contraseña" required="required" type="password">
                        </div>
                        <button class="btn btn-primary btn-block" type="submit">
                            Iniciar sesión
                            <svg aria-hidden="true" class="icon">
                                <use href="<%= ruta %>/assets/img/icons.svg#arrow">
                                </use>
                            </svg>
                        </button>
                        <p class="form-error alert alert-danger" hidden="hidden" id="login-error" role="alert"></p>
                    </form>
                    <p class="login-hint">
                        <svg aria-hidden="true" class="icon">
                            <use href="<%= ruta %>/assets/img/icons.svg#lock">
                            </use>
                        </svg>
                        Tus permisos dependen del rol asignado.
                    </p>
                    <p class="login-help">¿Necesitas acceso? Solicítalo al administrador.</p>
                </div>
                <p class="login-copyright">restaurApp · Local principal</p>
            </section>
        </main>

    <%@ include file="includes/avisos.jspf" %>
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
</body>
</html>

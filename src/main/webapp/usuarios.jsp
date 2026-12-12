<%@ page language="java" contentType="text/html; charset=UTF-8"
    pageEncoding="UTF-8" %>
<%@ page import="java.util.List" %>
<%@ page import="entidades.Usuario" %> 
<%
    String ruta = request.getContextPath();
    String pagina = "usuarios";
    String titulo = "Personal";
    List<Usuario> usuarios =
        (List<Usuario>) request.getAttribute("usuarios");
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
                <h1>Personal</h1>
                <p>Registra, consulta, edita y desactiva desde esta misma pantalla.</p>
            </div>
            <div class="row g-4">
                <div class="col-md-4">
                    <section class="card p-4 form-panel">
                        <!-- FORMULARIO: registrar o actualizar desde la misma vista -->
                        <div class="section-heading">
                            <h2 id="form-title">Nuevo registro</h2>
                            <span class="badge badge-neutral" id="form-mode">Alta</span>
                        </div>
                        <!-- FORMULARIO -->
                        <form action="<%= ruta %>/UsuarioServlet" data-entity="usuarios" id="crud-form" method="post">
                       		<input type="hidden" id="accion" name="accion" value="registrar">
                            <input id="registro-id" name="id" type="hidden">
                            <div class="field mb-3">
                                <label class="form-label" for="nombre">Nombre completo</label>
                                <input class="form-control" id="nombre" maxlength="80" minlength="3" name="nombre" required="required" type="text" value="">
                            </div>
                            <div class="field mb-3">
                                <label class="form-label" for="email">Correo</label>
                                <input class="form-control" id="email" maxlength="120" name="email" required="required" type="email" value="">
                            </div>
                            <div class="field mb-3">
                                <label class="form-label" for="rol">Rol</label>
                                <select class="form-select" id="rol" name="rol">
                                    <option value="Administrador">Administrador</option>
                                    <option value="Mesero">Mesero</option>
                                    <option value="Cocina">Cocina</option>
                                    <option value="Cajero">Cajero</option>
                                </select>
                            </div>
                            <div class="field mb-3">
                                <label class="form-label" for="clave">Contraseña inicial</label>
                                <input aria-describedby="password-help" autocomplete="new-password" class="form-control" id="clave" minlength="8" name="clave" type="password" value="">
                            </div>
                            <small class="field-help" id="password-help">Obligatoria al crear. En edición, déjala vacía para conservarla.</small>
                            <div class="field mb-3">
                                <label class="form-label" for="activo">Estado</label>
                                <select class="form-select" id="activo" name="activo">
                                    <option value="true">Activo</option>
                                    <option value="false">Inactivo</option>
                                </select>
                            </div>
                            <p class="form-error alert alert-danger" hidden="hidden" id="crud-error" role="alert"></p>
                            <div class="d-flex gap-2 flex-wrap mt-4">
                                <button class="btn btn-primary" id="btn-guardar" type="submit">Registrar</button>
                                <button class="btn btn-secondary" id="clear-form" type="button" disabled="disabled">Limpiar / Nuevo</button>
                            </div>
                        </form>
                    </section>
                </div>
                <div class="col-md-8">
                    <section aria-label="Listado de personal" class="card p-4 records-panel">
                        <!-- TABLA: registros -->
                        <div class="row g-3 mb-4">
                            <div class="field col-8 mb-3">
                                <label class="form-label" for="search-records">Buscar registro</label>
                                <input class="form-control" id="search-records" name="search-records" placeholder="Nombre o código" type="search">
                            </div>
                            <div class="field col-4 mb-3">
                                <label class="form-label" for="filter-active">Estado</label>
                                <select class="form-select" id="filter-active" name="filter-active">
                                    <option value="">Todos</option>
                                    <option value="true">Activos</option>
                                    <option value="false">Inactivos</option>
                                </select>
                            </div>
                        </div>
                        <div class="section-heading">
                            <h2>Registros del restaurante</h2>
                            <span class="muted" id="record-count"></span>
                        </div>
                        <!-- TABLA -->
                        <div class="table-scroll table-responsive">
                            <table class="table table-hover align-middle data-table">
                                <thead class="table-light">
                                    <tr>
                                        <th scope="col">Código</th>
                                        <th scope="col">Nombre</th>
                                        <th scope="col">Rol</th>
                                        <th scope="col">Estado</th>
                                        <th scope="col">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody id="crud-records">

    <% if (usuarios != null && !usuarios.isEmpty()) {
        for (Usuario u : usuarios) { %>

        <tr>
            <td><%= u.getId() %></td>
            <td><%= u.getNombre() %> <%= u.getApellidos() %></td>
            <td><%= u.getRol() %></td>
            <td>
                <%= u.isActivo() ? "Activo" : "Inactivo" %>
            </td>
            <td>
                <button type="button"
   				 class="btn btn-sm btn-secondary"
    			onclick="editarUsuario(
        			'<%= u.getId() %>',
        			'<%= u.getNombre().replace("'", "\\'") %>',
       			 	'<%= u.getCorreo() %>',
        			'<%= u.getRol() %>',
        			'<%= u.isActivo() %>'
    				)">
   				 	Editar
				</button>
            </td>
        </tr>

    <%  }
       } else { %>

        <tr>
            <td colspan="5" class="text-center">
                No hay personal registrado.
            </td>
        </tr>

    <% } %>

</tbody>
                            </table>
                        </div>
                        <p class="help-text">Selecciona «Editar» para cargar los datos en el formulario.</p>
                    </section>
                </div>
            </div>
            <p class="help-text">Correo único y válido. Contraseña de al menos 8 caracteres al crear. Los registros con historial se desactivan.</p>
        </main>
        <footer class="page-footer">
            <span>restaurApp · Gestión del restaurante</span>
            <span>Acciones pendientes de habilitación</span>
        </footer>
    </div>
		<script>
			function editarUsuario(id, nombre, correo, rol, activo) {
    		document.getElementById("registro-id").value = id;
    		document.getElementById("nombre").value = nombre;
    		document.getElementById("email").value = correo;
    		document.getElementById("rol").value = rol;
    		document.getElementById("activo").value = activo;

    		document.getElementById("accion").value = "actualizar";
   			document.getElementById("form-title").textContent = "Editar registro";
    		document.getElementById("form-mode").textContent = "Edición";
    		document.getElementById("btn-guardar").textContent = "Actualizar";

    		document.getElementById("clave").required = false;
    		document.getElementById("clave").value = "";

    		document.getElementById("main").scrollIntoView({
        	behavior: "smooth"
    		});
		}
		</script>
    <%@ include file="includes/avisos.jspf" %>
    <script src="<%= ruta %>/assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
    <script src="<%= ruta %>/assets/js/comun.js?v=20261210-3"></script>
</body>
</html>

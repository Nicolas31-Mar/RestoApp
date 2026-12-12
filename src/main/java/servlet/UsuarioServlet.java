
package servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.List;

import dao.DAOFactory;
import entidades.Usuario;
import interfaces.UsuarioInterface;

@WebServlet("/UsuarioServlet")
public class UsuarioServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    private UsuarioInterface usuarioDAO;

    @Override
    public void init() throws ServletException {
        usuarioDAO = DAOFactory.getDaoFactory(DAOFactory.MYSQL).getUsuario();
    }

    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        String accion = request.getParameter("accion");

        if (accion == null || accion.equals("listar")) {
            listarUsuarios(request, response);
        } else if (accion.equals("buscar")) {
            buscarUsuario(request, response);
        } else {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    "Accion no valida");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");

        String accion = request.getParameter("accion");

        if ("registrar".equals(accion)) {
            registrarUsuario(request, response);
        } else if ("actualizar".equals(accion)) {
            actualizarUsuario(request, response);
        } else if ("cambiarEstado".equals(accion)) {
            cambiarEstado(request, response);
        } else {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    "Accion no valida");
        }
    }

    private void listarUsuarios(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        List<Usuario> usuarios = usuarioDAO.listar();

        request.setAttribute("usuarios", usuarios);

        request.getRequestDispatcher("/usuarios.jsp")
                .forward(request, response);
    }

    private void buscarUsuario(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        try {
            int id = Integer.parseInt(request.getParameter("id"));
            Usuario usuario = usuarioDAO.buscar(id);

            request.setAttribute("usuario", usuario);

            request.getRequestDispatcher("/usuarios.jsp")
            .forward(request, response);

        } catch (NumberFormatException e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    "ID de usuario no valido");
        }
    }

    private void registrarUsuario(HttpServletRequest request,
            HttpServletResponse response)
            throws IOException {

        try {
        	String nombre = request.getParameter("nombre");
        	String correo = request.getParameter("email");
        	String rol = request.getParameter("rol");
        	String password = request.getParameter("clave");

        	String apellidos = request.getParameter("apellidos");

            Usuario usuario = new Usuario(
                    nombre, correo, apellidos, rol, true);

            boolean registrado =
                    usuarioDAO.registrar(usuario, password);

            if (registrado) {
                response.sendRedirect(
                        "UsuarioServlet?accion=listar&mensaje=registrado");
            } else {
                response.sendRedirect(
                        "UsuarioServlet?accion=listar&error=registro");
            }

        } catch (Exception e) {
            throw new IOException("Error al registrar usuario", e);
        }
    }


    private void actualizarUsuario(HttpServletRequest request,
    		HttpServletResponse response)
    		throws IOException {

    	try {
        int id = Integer.parseInt(request.getParameter("id"));

        String nombre = request.getParameter("nombre");
        String correo = request.getParameter("email");
        String rol = request.getParameter("rol");
        String activoTexto = request.getParameter("activo");

        String apellidos = request.getParameter("apellidos");

        Usuario usuario = new Usuario(
                nombre,
                correo,
                apellidos,
                rol,
                Boolean.parseBoolean(activoTexto)
        );

        usuario.setId(id);

        String password = request.getParameter("clave");

        boolean actualizado = usuarioDAO.actualizar(usuario, password);

        if (actualizado) {
            response.sendRedirect(
                    "UsuarioServlet?accion=listar&mensaje=actualizado");
        } else {
            response.sendRedirect(
                    "UsuarioServlet?accion=listar&error=actualizacion");
        }

    } catch (NumberFormatException e) {
        response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                "ID de usuario no valido");
    }
}


    private void cambiarEstado(HttpServletRequest request,
            HttpServletResponse response)
            throws IOException {

        try {
            int id = Integer.parseInt(request.getParameter("id"));
            boolean activo = Boolean.parseBoolean(
                    request.getParameter("activo"));

            boolean cambiado = usuarioDAO.cambiarEstado(id, activo);

            if (cambiado) {
                response.sendRedirect(
                        "UsuarioServlet?accion=listar&mensaje=estado");
            } else {
                response.sendRedirect(
                        "UsuarioServlet?accion=listar&error=estado");
            }

        } catch (NumberFormatException e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    "ID de usuario no valido");
        }
    }
}

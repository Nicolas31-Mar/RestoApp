package servlet;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;

import dao.DAOFactory;
import entidades.Plato;
import interfaces.PlatoInterface;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/PlatoServlet")
public class PlatoServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private PlatoInterface obtenerDAO() {
        DAOFactory dao = DAOFactory.getDaoFactory(DAOFactory.MYSQL);
        return dao.getPlato();
    }

    private boolean validarSesion(HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("usuario") == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }

        return true;
    }

    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        if (!validarSesion(request, response)) {
            return;
        }

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        List<Plato> platos = obtenerDAO().listar();

        StringBuilder json = new StringBuilder("[");
        boolean primero = true;

        for (Plato plato : platos) {

            if (!primero) {
                json.append(",");
            }

            BigDecimal precioCentimos =
                    plato.getPrecio().movePointRight(2);

            json.append("{")
                .append("\"id\":").append(plato.getId()).append(",")
                .append("\"name\":\"").append(escapar(plato.getNombre())).append("\",")
                .append("\"category\":\"").append(escapar(plato.getCategoria())).append("\",")
                .append("\"priceCents\":").append(precioCentimos.toPlainString()).append(",")
                .append("\"active\":").append(plato.isActivo()).append(",")
                .append("\"available\":true")
                .append("}");

            primero = false;
        }

        json.append("]");

        response.getWriter().write(json.toString());
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");

        if (!validarSesion(request, response)) {
            return;
        }

        String accion = request.getParameter("accion");

        try {

            PlatoInterface dao = obtenerDAO();

            switch (accion == null ? "" : accion) {

                case "registrar": {

                    Plato plato = obtenerDatos(request);

                    int resultado = dao.registrar(plato);

                    responder(response, resultado > 0,
                            "Plato registrado correctamente.");

                    break;
                }

                case "editar": {

                    Plato plato = obtenerDatos(request);

                    plato.setId(Integer.parseInt(
                            request.getParameter("id")));

                    int resultado = dao.editar(plato);

                    responder(response, resultado > 0,
                            "Plato actualizado correctamente.");

                    break;
                }

                case "desactivar": {

                    int id = Integer.parseInt(
                            request.getParameter("id"));

                    int resultado = dao.desactivar(id);

                    responder(response, resultado > 0,
                            "Plato desactivado correctamente.");

                    break;
                }

                default:

                    response.sendError(
                            HttpServletResponse.SC_BAD_REQUEST,
                            "Acción no válida.");
            }

        } catch (NumberFormatException e) {

            response.sendError(
                    HttpServletResponse.SC_BAD_REQUEST,
                    "El precio o identificador no es válido.");

        } catch (IllegalArgumentException e) {

            response.sendError(
                    HttpServletResponse.SC_BAD_REQUEST,
                    e.getMessage());

        } catch (Exception e) {

            e.printStackTrace();

            response.sendError(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "No se pudo procesar la operación.");
        }
    }

    private Plato obtenerDatos(HttpServletRequest request) {

        String nombre = request.getParameter("nombre");
        String categoria = request.getParameter("categoria");
        String precioTexto = request.getParameter("precio");
        String activoTexto = request.getParameter("activo");

        if (nombre == null || nombre.trim().isEmpty()
                || categoria == null || categoria.trim().isEmpty()
                || precioTexto == null || precioTexto.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Completa todos los campos obligatorios.");
        }

        BigDecimal precio = new BigDecimal(precioTexto);

        if (precio.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "El precio no puede ser negativo.");
        }

        boolean activo = Boolean.parseBoolean(activoTexto);

        return new Plato(
                nombre.trim(),
                categoria.trim(),
                precio,
                activo
        );
    }

    private void responder(HttpServletResponse response,
            boolean correcto, String mensaje) throws IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                "{\"success\":" + correcto
                + ",\"message\":\"" + escapar(mensaje) + "\"}"
        );
    }

    private String escapar(String texto) {

        if (texto == null) {
            return "";
        }

        return texto.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r");
    }
}

package servlet;

import java.io.IOException;
import java.util.List;

import dao.DAOFactory;
import entidades.Mesa;
import interfaces.MesaInterface;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/MesaServlet")
public class MesaServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    // READ: listar mesas
    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        if (!validarSesion(request, response)) {
            return;
        }

        try {
            MesaInterface dao = obtenerDAO();
            List<Mesa> mesas = dao.listar();

            StringBuilder json = new StringBuilder("[");
            boolean primero = true;

            for (Mesa mesa : mesas) {

                if (!primero) {
                    json.append(",");
                }

                json.append("{")
                    .append("\"id\":").append(mesa.getId()).append(",")
                    .append("\"name\":\"").append(escapar(mesa.getNombre())).append("\",")
                    .append("\"zone\":\"").append(escapar(mesa.getZona())).append("\",")
                    .append("\"capacity\":").append(mesa.getCapacidad()).append(",")
                    .append("\"active\":").append(mesa.isActivo())
                    .append("}");

                primero = false;
            }

            json.append("]");

            response.getWriter().write(json.toString());

        } catch (Exception e) {
            e.printStackTrace();
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "No se pudieron cargar las mesas.");
        }
    }

    // CREATE, UPDATE y DELETE lógico
    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        if (!validarSesion(request, response)) {
            return;
        }

        String accion = request.getParameter("accion");

        try {

            MesaInterface dao = obtenerDAO();

            if ("registrar".equals(accion)) {

                Mesa mesa = obtenerDatos(request);

                int resultado = dao.registrar(mesa);

                responder(response, resultado > 0,
                        resultado > 0
                        ? "Mesa registrada correctamente."
                        : "No se pudo registrar la mesa.");

            } else if ("editar".equals(accion)) {

                int id = Integer.parseInt(request.getParameter("id"));

                Mesa mesa = obtenerDatos(request);
                mesa.setId(id);

                int resultado = dao.editar(mesa);

                responder(response, resultado > 0,
                        resultado > 0
                        ? "Mesa actualizada correctamente."
                        : "No se pudo actualizar la mesa.");

            } else if ("desactivar".equals(accion)) {

                int id = Integer.parseInt(request.getParameter("id"));

                int resultado = dao.desactivar(id);

                responder(response, resultado > 0,
                        resultado > 0
                        ? "Mesa desactivada correctamente."
                        : "No se pudo desactivar la mesa.");

            } else {

                response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                        "Acción no válida.");
            }

        } catch (NumberFormatException e) {

            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    "Verifica los datos numéricos.");

        } catch (IllegalArgumentException e) {

            response.sendError(HttpServletResponse.SC_BAD_REQUEST,
                    e.getMessage());

        } catch (Exception e) {

            e.printStackTrace();

            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Ocurrió un error al procesar la solicitud.");
        }
    }

    // Obtener el DAO mediante la fábrica
    private MesaInterface obtenerDAO() {

        DAOFactory fabrica = DAOFactory.getDaoFactory(DAOFactory.MYSQL);

        return fabrica.getMesa();
    }

    // Validar sesión
    private boolean validarSesion(HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("usuario") == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                    "La sesión ha expirado.");
            return false;
        }

        return true;
    }

    // Obtener los datos enviados por el formulario
    private Mesa obtenerDatos(HttpServletRequest request) {

        String nombre = request.getParameter("nombre");
        String zona = request.getParameter("zona");
        String capacidadTexto = request.getParameter("capacidad");
        String activoTexto = request.getParameter("activo");

        if (nombre == null || nombre.trim().length() < 3
                || nombre.trim().length() > 30) {
            throw new IllegalArgumentException(
                    "El nombre debe tener entre 3 y 30 caracteres.");
        }

        if (zona == null || (!zona.equals("Salón principal")
                && !zona.equals("Terraza"))) {
            throw new IllegalArgumentException("Selecciona una zona válida.");
        }

        int capacidad = Integer.parseInt(capacidadTexto);

        if (capacidad < 1 || capacidad > 20) {
            throw new IllegalArgumentException(
                    "La capacidad debe estar entre 1 y 20 personas.");
        }

        if (!"true".equals(activoTexto) && !"false".equals(activoTexto)) {
            throw new IllegalArgumentException("Selecciona un estado válido.");
        }

        boolean activo = Boolean.parseBoolean(activoTexto);

        return new Mesa(nombre.trim(), zona, capacidad, activo);
    }

    // Respuesta JSON para registrar, editar y desactivar
    private void responder(HttpServletResponse response,
            boolean success, String message) throws IOException {

        String json = "{\"success\":" + success
                + ",\"message\":\"" + escapar(message) + "\"}";

        response.getWriter().write(json);
    }

    // Escapar caracteres especiales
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

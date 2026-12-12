package servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import modelos.ConsultaPedidoModel;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;

@WebServlet("/ConsultaPedidos")
public class ConsultaPedidoServlet extends HttpServlet {

    private final ConsultaPedidoModel modelo = new ConsultaPedidoModel();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        String desdeTexto = request.getParameter("desde");
        String hastaTexto = request.getParameter("hasta");
        String mesaTexto = request.getParameter("mesa");
        String estado = request.getParameter("estado");

        if (desdeTexto == null || desdeTexto.isBlank()
                || hastaTexto == null || hastaTexto.isBlank()) {
            response.sendError(400, "Ingresa las fechas Desde y Hasta.");
            return;
        }

        try {
            LocalDate desde = LocalDate.parse(desdeTexto);
            LocalDate hasta = LocalDate.parse(hastaTexto);

            if (hasta.isBefore(desde)) {
                response.sendError(400, "Hasta debe ser igual o posterior a Desde.");
                return;
            }

            Integer idMesa = mesaTexto == null || mesaTexto.isBlank()
                    ? null : Integer.valueOf(mesaTexto);

            request.setAttribute("pedidos", modelo.consultar(desde, hasta, idMesa, estado));
            request.getRequestDispatcher("/consultas.jsp").forward(request, response);

        } catch (DateTimeParseException | NumberFormatException e) {
            response.sendError(400, "Revisa las fechas y la mesa seleccionada.");
        } catch (SQLException e) {
            throw new ServletException("No se pudieron consultar los pedidos.", e);
        }
    }
}
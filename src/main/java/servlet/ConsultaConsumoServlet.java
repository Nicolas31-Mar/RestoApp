package servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import modelos.ConsultaConsumoModel;
import modelos.ConsultaConsumoModel.LineaConsumo;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;

@WebServlet("/ConsultaConsumo")
public class ConsultaConsumoServlet extends HttpServlet {

    private final ConsultaConsumoModel modelo = new ConsultaConsumoModel();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        try {
            int idMesa = Integer.parseInt(request.getParameter("consume-table"));
            int idPedido = Integer.parseInt(request.getParameter("consume-order"));

            if (idMesa <= 0 || idPedido <= 0) {
                response.sendError(400, "Selecciona una mesa y un pedido válidos.");
                return;
            }

            List<LineaConsumo> lineas = modelo.consultar(idMesa, idPedido);
            BigDecimal total = lineas.stream()
                    .map(LineaConsumo::importe)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            request.setAttribute("lineasConsumo", lineas);
            request.setAttribute("totalConsumo", total);
            request.getRequestDispatcher("/consultas.jsp").forward(request, response);

        } catch (NumberFormatException e) {
            response.sendError(400, "Selecciona una mesa y un pedido válidos.");
        } catch (SQLException e) {
            throw new ServletException("No se pudo consultar el consumo.", e);
        }
    }
}
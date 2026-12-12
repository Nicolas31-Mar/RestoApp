package servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import modelos.ReporteVentasModel;
import modelos.ReporteVentasModel.Cobro;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

@WebServlet("/ReporteVentas")
public class ReporteVentasServlet extends HttpServlet {

    public record FilaVenta(String metodo, int pedidos, BigDecimal importe) {
    }

    private final ReporteVentasModel modelo = new ReporteVentasModel();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        String desdeTexto = request.getParameter("desde");
        String hastaTexto = request.getParameter("hasta");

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

            Map<String, BigDecimal> importesPorMetodo = new TreeMap<>();
            Map<String, Set<Integer>> pedidosPorMetodo = new TreeMap<>();
            Set<Integer> pedidosPagados = new HashSet<>();
            BigDecimal total = BigDecimal.ZERO;

            for (Cobro cobro : modelo.consultar(desde, hasta)) {
                importesPorMetodo.merge(cobro.metodo(), cobro.importe(), BigDecimal::add);
                pedidosPorMetodo.computeIfAbsent(cobro.metodo(), metodo -> new HashSet<>())
                        .add(cobro.idPedido());
                pedidosPagados.add(cobro.idPedido());
                total = total.add(cobro.importe());
            }

            List<FilaVenta> filas = new ArrayList<>();
            for (Map.Entry<String, BigDecimal> entrada : importesPorMetodo.entrySet()) {
                String metodo = entrada.getKey();
                filas.add(new FilaVenta(
                        metodo, pedidosPorMetodo.get(metodo).size(), entrada.getValue()));
            }

            int cantidad = pedidosPagados.size();
            BigDecimal promedio = cantidad == 0
                    ? BigDecimal.ZERO.setScale(2)
                    : total.divide(BigDecimal.valueOf(cantidad), 2, RoundingMode.HALF_UP);

            request.setAttribute("filasVentas", filas);
            request.setAttribute("totalVentas", total.setScale(2, RoundingMode.HALF_UP));
            request.setAttribute("cantidadVentas", cantidad);
            request.setAttribute("promedioVentas", promedio);
            request.getRequestDispatcher("/reportes.jsp").forward(request, response);

        } catch (DateTimeParseException e) {
            response.sendError(400, "Revisa las fechas ingresadas.");
        } catch (SQLException e) {
            throw new ServletException("No se pudo generar el reporte de ventas.", e);
        }
    }
}
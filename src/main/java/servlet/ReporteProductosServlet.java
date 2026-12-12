package servlet;

import database.MysqlConexion;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

@WebServlet("/ReporteProductos")
public class ReporteProductosServlet extends HttpServlet {

    public record FilaProducto(String nombre, long unidades,
                               BigDecimal precioPromedio, BigDecimal ingreso) {
    }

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

            List<FilaProducto> filas = consultar(desde, hasta);
            long unidades = 0;
            BigDecimal total = BigDecimal.ZERO.setScale(2);

            for (FilaProducto fila : filas) {
                unidades += fila.unidades();
                total = total.add(fila.ingreso());
            }

            request.setAttribute("filasProductos", filas);
            request.setAttribute("unidadesProductos", unidades);
            request.setAttribute("totalProductos", total);
            request.getRequestDispatcher("/reportes.jsp?tipo=productos")
                    .forward(request, response);

        } catch (DateTimeParseException e) {
            response.sendError(400, "Revisa las fechas ingresadas.");
        } catch (SQLException e) {
            throw new ServletException("No se pudo generar el reporte de productos.", e);
        }
    }

    private List<FilaProducto> consultar(LocalDate desde, LocalDate hasta)
            throws SQLException {

        String sql = """
                SELECT pl.nombre,
                       SUM(d.cantidad) AS unidades,
                       SUM(d.cantidad * d.precioUnitario) AS ingreso
                FROM detalle_pedido d
                JOIN plato pl ON pl.id = d.idPlato
                WHERE EXISTS (
                    SELECT 1
                    FROM pago pg
                    WHERE pg.idPedido = d.idPedido
                      AND pg.fecha >= ?
                      AND pg.fecha < ?
                )
                GROUP BY pl.id, pl.nombre
                ORDER BY unidades DESC, pl.nombre
                """;

        List<FilaProducto> filas = new ArrayList<>();

        try (Connection cn = MysqlConexion.getConexion()) {
            if (cn == null) {
                throw new SQLException("No se pudo conectar a restaurapp.");
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {
                ps.setTimestamp(1, Timestamp.valueOf(desde.atStartOfDay()));
                ps.setTimestamp(2, Timestamp.valueOf(hasta.plusDays(1).atStartOfDay()));

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        long unidades = rs.getLong("unidades");
                        BigDecimal ingreso = rs.getBigDecimal("ingreso");
                        BigDecimal promedio = unidades == 0
                                ? BigDecimal.ZERO.setScale(2)
                                : ingreso.divide(
                                        BigDecimal.valueOf(unidades), 2, RoundingMode.HALF_UP);

                        filas.add(new FilaProducto(
                                rs.getString("nombre"), unidades, promedio, ingreso));
                    }
                }
            }
        }

        return filas;
    }
}
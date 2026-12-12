package modelos;

import database.MysqlConexion;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class ReporteVentasModel {

    public record Cobro(int idPedido, LocalDateTime fecha, String metodo,
                        BigDecimal importe) {
    }

    public List<Cobro> consultar(LocalDate desde, LocalDate hasta) throws SQLException {
        String sql = """
                SELECT idPedido, fecha, metodo, importe
                FROM pago
                WHERE fecha >= ? AND fecha < ?
                ORDER BY fecha, idPedido
                """;

        List<Cobro> cobros = new ArrayList<>();

        try (Connection cn = MysqlConexion.getConexion()) {
            if (cn == null) {
                throw new SQLException("No se pudo conectar a restaurapp.");
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {
                ps.setTimestamp(1, Timestamp.valueOf(desde.atStartOfDay()));
                ps.setTimestamp(2, Timestamp.valueOf(hasta.plusDays(1).atStartOfDay()));

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        cobros.add(new Cobro(
                                rs.getInt("idPedido"),
                                rs.getTimestamp("fecha").toLocalDateTime(),
                                rs.getString("metodo"),
                                rs.getBigDecimal("importe")));
                    }
                }
            }
        }

        return cobros;
    }
}
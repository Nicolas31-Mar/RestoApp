package modelos;

import database.MysqlConexion;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ConsultaConsumoModel {

    public record LineaConsumo(
            String producto,
            int cantidad,
            BigDecimal precioUnitario,
            BigDecimal importe) {
    }

    public List<LineaConsumo> consultar(int idMesa, int idPedido) throws SQLException {
        String sql = """
                SELECT plato.nombre AS producto,
                       d.cantidad,
                       d.precioUnitario,
                       d.cantidad * d.precioUnitario AS importe
                FROM detalle_pedido d
                JOIN plato ON plato.id = d.idPlato
                JOIN pedido p ON p.id = d.idPedido
                WHERE p.idMesa = ? AND p.id = ?
                ORDER BY plato.nombre
                """;

        List<LineaConsumo> lineas = new ArrayList<>();

        try (Connection cn = MysqlConexion.getConexion()) {
            if (cn == null) {
                throw new SQLException("No se pudo conectar a restaurapp.");
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {
                ps.setInt(1, idMesa);
                ps.setInt(2, idPedido);

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        lineas.add(new LineaConsumo(
                                rs.getString("producto"),
                                rs.getInt("cantidad"),
                                rs.getBigDecimal("precioUnitario"),
                                rs.getBigDecimal("importe")));
                    }
                }
            }
        }

        return lineas;
    }
}
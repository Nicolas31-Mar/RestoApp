package modelos;

import database.MysqlConexion;
import entidades.PedidoVista;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class ConsultaPedidoModel {

    public List<PedidoVista> consultar(LocalDate desde, LocalDate hasta,
            Integer idMesa, String estado) throws SQLException {

        boolean filtraMesa = idMesa != null;
        boolean filtraEstado = estado != null && !estado.isBlank();

        String sql = """
                        SELECT p.id, p.idMesa, m.nombre AS mesa, p.fecha, p.estado,
                       COALESCE((
                           SELECT SUM(d.cantidad * d.precioUnitario)
                           FROM detalle_pedido d
                           WHERE d.idPedido = p.id
                       ), 0) AS importe
                FROM pedido p
                JOIN mesa m ON m.id = p.idMesa
                WHERE p.fecha >= ? AND p.fecha < ?
                """;

        if (filtraMesa) {
            sql += " AND p.idMesa = ?";
        }
        if (filtraEstado) {
            sql += " AND p.estado = ?";
        }
        sql += " ORDER BY p.fecha, p.id";

        List<PedidoVista> pedidos = new ArrayList<>();

        try (Connection cn = MysqlConexion.getConexion()) {
            if (cn == null) {
                throw new SQLException("No se pudo conectar a restaurapp.");
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {
                ps.setTimestamp(1, Timestamp.valueOf(desde.atStartOfDay()));
                ps.setTimestamp(2, Timestamp.valueOf(hasta.plusDays(1).atStartOfDay()));

                int parametro = 3;
                if (filtraMesa) {
                    ps.setInt(parametro++, idMesa);
                }
                if (filtraEstado) {
                    ps.setString(parametro, estado);
                }

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        PedidoVista pedido = new PedidoVista();
                        pedido.setId(rs.getInt("id"));
                        pedido.setIdMesa(rs.getInt("idMesa"));
                        pedido.setNombreMesa(rs.getString("mesa"));
                        pedido.setFecha(rs.getTimestamp("fecha").toLocalDateTime());
                        pedido.setEstado(rs.getString("estado"));
                        pedido.setTotal(rs.getBigDecimal("importe"));
                        pedidos.add(pedido);
                    }
                }
            }
        }

        return pedidos;
    }
}
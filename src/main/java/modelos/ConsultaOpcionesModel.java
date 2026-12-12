package modelos;

import database.MysqlConexion;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ConsultaOpcionesModel {

    public record MesaOpcion(int id, String nombre) {}
    public record PedidoOpcion(int id, int idMesa) {}
    public record Opciones(List<MesaOpcion> mesas, List<PedidoOpcion> pedidos) {}

    public Opciones listar() throws SQLException {
        String sql = """
                SELECT m.id AS idMesa, m.nombre, p.id AS idPedido
                FROM mesa m
                LEFT JOIN pedido p ON p.idMesa = m.id
                ORDER BY m.nombre, m.id, p.fecha DESC, p.id DESC
                """;

        Map<Integer, MesaOpcion> mesas = new LinkedHashMap<>();
        List<PedidoOpcion> pedidos = new ArrayList<>();

        try (Connection cn = MysqlConexion.getConexion()) {
            if (cn == null) {
                throw new SQLException("No se pudo conectar a restaurapp.");
            }

            try (PreparedStatement ps = cn.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    int idMesa = rs.getInt("idMesa");
                    mesas.putIfAbsent(idMesa, new MesaOpcion(idMesa, rs.getString("nombre")));

                    int idPedido = rs.getInt("idPedido");
                    if (!rs.wasNull()) {
                        pedidos.add(new PedidoOpcion(idPedido, idMesa));
                    }
                }
            }
        }

        return new Opciones(new ArrayList<>(mesas.values()), pedidos);
    }
}
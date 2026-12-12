package modelos;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import java.math.BigDecimal;

import database.MysqlConexion;
import entidades.Pedido;
import entidades.DetallePedido;
import entidades.PedidoVista;
import entidades.DetallePedidoVista;
import interfaces.PedidoInterface;

public class PedidoModel implements PedidoInterface {

    @Override
    public List<PedidoVista> listarActivos() {

        List<PedidoVista> lista = new ArrayList<>();

        String sql = "SELECT p.id, p.idMesa, m.nombre AS nombreMesa, "
                + "p.fecha, p.estado, p.observacion, "
                + "COALESCE(SUM(dp.cantidad * dp.precioUnitario), 0) AS total "
                + "FROM pedido p "
                + "INNER JOIN mesa m ON p.idMesa = m.id "
                + "LEFT JOIN detalle_pedido dp ON p.id = dp.idPedido "
                + "WHERE p.estado <> 'Pagado' "
                + "GROUP BY p.id, p.idMesa, m.nombre, "
                + "p.fecha, p.estado, p.observacion "
                + "ORDER BY p.fecha DESC";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return lista;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {

                while (rs.next()) {

                    PedidoVista pedido = new PedidoVista();

                    pedido.setId(rs.getInt("id"));
                    pedido.setIdMesa(rs.getInt("idMesa"));
                    pedido.setNombreMesa(rs.getString("nombreMesa"));

                    Timestamp fecha = rs.getTimestamp("fecha");

                    if (fecha != null) {
                        pedido.setFecha(fecha.toLocalDateTime());
                    }

                    pedido.setEstado(rs.getString("estado"));
                    pedido.setObservacion(rs.getString("observacion"));
                    pedido.setTotal(rs.getBigDecimal("total"));

                    pedido.setDetalles(
                        listarDetalles(cn, pedido.getId())
                    );

                    lista.add(pedido);
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return lista;
    }

    private List<DetallePedidoVista> listarDetalles(
            Connection cn, int idPedido) {

        List<DetallePedidoVista> lista = new ArrayList<>();

        String sql = "SELECT dp.idPlato, pl.nombre AS nombrePlato, "
                + "dp.cantidad, dp.precioUnitario, "
                + "(dp.cantidad * dp.precioUnitario) AS subtotal "
                + "FROM detalle_pedido dp "
                + "INNER JOIN plato pl ON dp.idPlato = pl.id "
                + "WHERE dp.idPedido = ?";

        try (PreparedStatement ps = cn.prepareStatement(sql)) {

            ps.setInt(1, idPedido);

            try (ResultSet rs = ps.executeQuery()) {

                while (rs.next()) {

                    DetallePedidoVista detalle =
                            new DetallePedidoVista();

                    detalle.setIdPlato(rs.getInt("idPlato"));
                    detalle.setNombrePlato(rs.getString("nombrePlato"));
                    detalle.setCantidad(rs.getInt("cantidad"));
                    detalle.setPrecioUnitario(
                            rs.getBigDecimal("precioUnitario"));
                    detalle.setSubtotal(rs.getBigDecimal("subtotal"));

                    lista.add(detalle);
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return lista;
    }

    @Override
    public int guardar(Pedido pedido, List<DetallePedido> detalles) {

        int idPedido = 0;
        Connection cn = null;

        if (pedido == null || detalles == null || detalles.isEmpty()) {
            return 0;
        }

        if (pedido.getIdMesa() <= 0 || pedido.getIdUsuario() <= 0) {
            return 0;
        }

        for (DetallePedido detalle : detalles) {

            if (detalle == null
                    || detalle.getIdPlato() <= 0
                    || detalle.getCantidad() <= 0
                    || detalle.getPrecioUnitario() == null
                    || detalle.getPrecioUnitario().compareTo(BigDecimal.ZERO) < 0) {

                return 0;
            }
        }

        String sqlPedido = "INSERT INTO pedido "
                + "(idMesa, idUsuario, estado, observacion) "
                + "VALUES (?, ?, ?, ?)";

        String sqlDetalle = "INSERT INTO detalle_pedido "
                + "(idPedido, idPlato, cantidad, precioUnitario) "
                + "VALUES (?, ?, ?, ?)";

        try {

            cn = MysqlConexion.getConexion();

            if (cn == null) {
                return 0;
            }

            cn.setAutoCommit(false);

            try (PreparedStatement psPedido = cn.prepareStatement(
                    sqlPedido, Statement.RETURN_GENERATED_KEYS)) {

                psPedido.setInt(1, pedido.getIdMesa());
                psPedido.setInt(2, pedido.getIdUsuario());

                String estado = pedido.getEstado();

                if (estado == null || estado.trim().isEmpty()) {
                    estado = "Pendiente";
                }

                psPedido.setString(3, estado);
                psPedido.setString(4, pedido.getObservacion());

                psPedido.executeUpdate();

                try (ResultSet rs = psPedido.getGeneratedKeys()) {

                    if (rs.next()) {
                        idPedido = rs.getInt(1);
                    } else {
                        throw new Exception(
                                "No se pudo recuperar el ID del pedido.");
                    }
                }
            }

            try (PreparedStatement psDetalle =
                    cn.prepareStatement(sqlDetalle)) {

                for (DetallePedido detalle : detalles) {

                    psDetalle.setInt(1, idPedido);
                    psDetalle.setInt(2, detalle.getIdPlato());
                    psDetalle.setInt(3, detalle.getCantidad());
                    psDetalle.setBigDecimal(
                            4, detalle.getPrecioUnitario());

                    psDetalle.addBatch();
                }

                psDetalle.executeBatch();
            }

            cn.commit();

        } catch (Exception e) {

            e.printStackTrace();

            if (cn != null) {
                try {
                    cn.rollback();
                } catch (Exception ex) {
                    ex.printStackTrace();
                }
            }

            idPedido = 0;

        } finally {

            if (cn != null) {
                try {
                    cn.setAutoCommit(true);
                    cn.close();
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }

        return idPedido;
    }

    @Override
    public int actualizarEstado(int idPedido, String estado) {

        int resultado = 0;

        List<String> estadosPermitidos = Arrays.asList(
                "Pendiente",
                "En preparación",
                "Listo",
                "Entregado",
                "Pagado"
        );

        if (idPedido <= 0 || estado == null
                || !estadosPermitidos.contains(estado)) {
            return 0;
        }

        String sql = "UPDATE pedido SET estado = ? WHERE id = ?";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, estado);
                ps.setInt(2, idPedido);

                resultado = ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return resultado;
    }
}

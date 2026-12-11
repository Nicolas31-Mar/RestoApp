package modelos;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;

import database.MysqlConexion;
import entidades.DetallePedido;
import entidades.Pago;
import entidades.Pedido;
import interfaces.PagoInterface;

public class PagoModel implements PagoInterface {

	@Override
	public ArrayList<Pedido> listarPedidosPorCobrar() {
		
		ArrayList<Pedido> lista = new ArrayList<Pedido>();

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT p.* FROM pedido AS p "
	                + "LEFT JOIN pago AS pa ON p.id = pa.idPedido "
	                + "WHERE p.estado = 'Entregado' "
	                + "AND pa.id IS NULL "
	                + "ORDER BY p.fecha";

	        ps = cn.prepareStatement(sql);

	        rs = ps.executeQuery();

	        while (rs.next()) {

	            Pedido pedido = new Pedido();

	            pedido.setId(rs.getInt("id"));
	            pedido.setIdMesa(rs.getInt("idMesa"));
	            pedido.setIdUsuario(rs.getInt("idUsuario"));
	            pedido.setFecha(
	                    rs.getTimestamp("fecha").toLocalDateTime());
	            pedido.setEstado(rs.getString("estado"));
	            pedido.setObservacion(rs.getString("observacion"));

	            lista.add(pedido);
	        }

	    } catch (Exception e) {
	        e.printStackTrace();

	    } finally {
	        try {
	            if (rs != null) {
	                rs.close();
	            }

	            if (ps != null) {
	                ps.close();
	            }

	            if (cn != null) {
	                cn.close();
	            }

	        } catch (Exception e) {
	            e.printStackTrace();
	        }
	    }

	    return lista;
	}

	@Override
	public ArrayList<DetallePedido> listarDetallePedido(int idPedido) {
		
		ArrayList<DetallePedido> lista = new ArrayList<DetallePedido>();

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT dp.*, p.nombre AS nombrePlato "
	                + "FROM detalle_pedido AS dp "
	                + "INNER JOIN plato AS p ON dp.idPlato = p.id "
	                + "WHERE dp.idPedido = ? "
	                + "ORDER BY dp.id";

	        ps = cn.prepareStatement(sql);
	        ps.setInt(1, idPedido);

	        rs = ps.executeQuery();

	        while (rs.next()) {

	            DetallePedido detalle = new DetallePedido();

	            detalle.setId(rs.getInt("id"));
	            detalle.setIdPedido(rs.getInt("idPedido"));
	            detalle.setIdPlato(rs.getInt("idPlato"));
	            detalle.setCantidad(rs.getInt("cantidad"));
	            detalle.setPrecioUnitario(rs.getBigDecimal("precioUnitario"));
	            detalle.setNombrePlato(rs.getString("nombrePlato"));

	            lista.add(detalle);
	        }

	    } catch (Exception e) {
	        e.printStackTrace();

	    } finally {
	        try {
	            if (rs != null) {
	                rs.close();
	            }

	            if (ps != null) {
	                ps.close();
	            }

	            if (cn != null) {
	                cn.close();
	            }

	        } catch (Exception e) {
	            e.printStackTrace();
	        }
	    }

	    return lista;
	}

	@Override
	public BigDecimal calcularTotal(int idPedido) {
		
		BigDecimal total = null;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT IFNULL(SUM(cantidad * precioUnitario), 0) "
	                + "AS total FROM detalle_pedido "
	                + "WHERE idPedido = ?";

	        ps = cn.prepareStatement(sql);
	        ps.setInt(1, idPedido);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            total = rs.getBigDecimal("total");
	        }

	    } catch (Exception e) {
	        e.printStackTrace();

	    } finally {
	        try {
	            if (rs != null) {
	                rs.close();
	            }

	            if (ps != null) {
	                ps.close();
	            }

	            if (cn != null) {
	                cn.close();
	            }

	        } catch (Exception e) {
	            e.printStackTrace();
	        }
	    }

	    return total;
	}

	@Override
	public int registrarPago(Pago pago) {
		int resultado = 0;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    if (pago == null || pago.getIdPedido() <= 0) {
	        return 0;
	    }

	    String metodo = pago.getMetodo();

	    if (!"Efectivo".equals(metodo)
	            && !"Tarjeta".equals(metodo)) {
	        return 0;
	    }

	    try {
	        cn = MysqlConexion.getConexion();

	        if (cn == null) {
	            return 0;
	        }

	        cn.setAutoCommit(false);

	        String sqlPedido = "UPDATE pedido SET estado = 'Pagado' "
	                + "WHERE id = ? AND estado = 'Entregado'";

	        ps = cn.prepareStatement(sqlPedido);
	        ps.setInt(1, pago.getIdPedido());

	        int filas = ps.executeUpdate();
	        ps.close();

	        if (filas != 1) {
	            throw new SQLException(
	                    "El pedido no existe o no está pendiente de cobro.");
	        }

	        String sqlTotal = "SELECT IFNULL(SUM(cantidad * precioUnitario), 0) "
	                + "AS total FROM detalle_pedido WHERE idPedido = ?";

	        ps = cn.prepareStatement(sqlTotal);
	        ps.setInt(1, pago.getIdPedido());

	        rs = ps.executeQuery();
	        rs.next();

	        BigDecimal total = rs.getBigDecimal("total");

	        rs.close();
	        ps.close();

	        if (total.compareTo(BigDecimal.ZERO) <= 0) {
	            throw new SQLException(
	                    "El pedido no tiene un importe válido para cobrar.");
	        }

	        BigDecimal recibido = total;
	        BigDecimal vuelto = BigDecimal.ZERO;

	        if ("Efectivo".equals(metodo)) {

	            recibido = pago.getRecibido();

	            if (recibido == null
	                    || recibido.scale() > 2
	                    || recibido.compareTo(total) < 0) {

	                throw new SQLException(
	                        "El efectivo recibido no es válido o es insuficiente.");
	            }

	            vuelto = recibido.subtract(total);
	        }

	        String sqlPago = "INSERT INTO pago "
	                + "(idPedido, metodo, importe, recibido, vuelto) "
	                + "VALUES (?, ?, ?, ?, ?)";

	        ps = cn.prepareStatement(sqlPago);

	        ps.setInt(1, pago.getIdPedido());
	        ps.setString(2, metodo);
	        ps.setBigDecimal(3, total);
	        ps.setBigDecimal(4, recibido);
	        ps.setBigDecimal(5, vuelto);

	        int pagosRegistrados = ps.executeUpdate();

	        if (pagosRegistrados != 1) {
	            throw new SQLException("No se pudo registrar el pago.");
	        }

	        cn.commit();
	        resultado = 1;

	    } catch (Exception e) {

	        if (cn != null) {
	            try {
	                cn.rollback();
	            } catch (SQLException error) {
	                error.printStackTrace();
	            }
	        }

	        e.printStackTrace();

	    } finally {
	        try {
	            if (rs != null) {
	                rs.close();
	            }

	            if (ps != null) {
	                ps.close();
	            }

	        } catch (SQLException e) {
	            e.printStackTrace();

	        } finally {
	            if (cn != null) {
	                try {
	                    cn.close();
	                } catch (SQLException e) {
	                    e.printStackTrace();
	                }
	            }
	        }
	    }

	    return resultado;
	}
	
}

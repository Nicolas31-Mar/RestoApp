package modelos;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;

import database.MysqlConexion;
import entidades.Pedido;
import interfaces.InicioInterface;

public class InicioModel implements InicioInterface {

	@Override
	public BigDecimal obtenerVentasDelDia() {
		BigDecimal ventas = null;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT IFNULL(SUM(importe), 0) AS ventas "
	                + "FROM pago "
	                + "WHERE DATE(fecha) = CURDATE()";

	        ps = cn.prepareStatement(sql);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            ventas = rs.getBigDecimal("ventas");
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

	    return ventas;
	}

	@Override
	public int contarPagosDelDia() {
		int cantidad = -1;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT COUNT(*) AS cantidad "
	                + "FROM pago "
	                + "WHERE DATE(fecha) = CURDATE()";

	        ps = cn.prepareStatement(sql);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            cantidad = rs.getInt("cantidad");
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

	    return cantidad;
	}

	@Override
	public int contarMesasActivas() {
		int cantidad = -1;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT COUNT(*) AS cantidad "
	                + "FROM mesa "
	                + "WHERE activo = TRUE";

	        ps = cn.prepareStatement(sql);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            cantidad = rs.getInt("cantidad");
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

	    return cantidad;
	}

	@Override
	public int contarMesasEnAtencion() {
		int cantidad = -1;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT COUNT(DISTINCT m.id) AS cantidad "
	                + "FROM mesa AS m "
	                + "INNER JOIN pedido AS p ON p.idMesa = m.id "
	                + "WHERE m.activo = TRUE "
	                + "AND p.estado IN "
	                + "('Pendiente', 'En preparación', 'Listo', 'Entregado')";

	        ps = cn.prepareStatement(sql);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            cantidad = rs.getInt("cantidad");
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

	    return cantidad;
	}

	@Override
	public int contarPedidosPorEstado(String estado) {
		int cantidad = -1;

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT COUNT(*) AS cantidad "
	                + "FROM pedido "
	                + "WHERE estado = ?";

	        ps = cn.prepareStatement(sql);
	        ps.setString(1, estado);

	        rs = ps.executeQuery();

	        if (rs.next()) {
	            cantidad = rs.getInt("cantidad");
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

	    return cantidad;
	}

	@Override
	public ArrayList<Pedido> listarPedidosActivos() {
		ArrayList<Pedido> lista = new ArrayList<Pedido>();

	    Connection cn = null;
	    PreparedStatement ps = null;
	    ResultSet rs = null;

	    try {
	        cn = MysqlConexion.getConexion();

	        String sql = "SELECT p.*, m.nombre AS nombreMesa, "
	                + "IFNULL(SUM(d.cantidad * d.precioUnitario), 0) AS total "
	                + "FROM pedido AS p "
	                + "INNER JOIN mesa AS m ON p.idMesa = m.id "
	                + "LEFT JOIN detalle_pedido AS d ON d.idPedido = p.id "
	                + "WHERE p.estado IN "
	                + "('Pendiente', 'En preparación', 'Listo', 'Entregado') "
	                + "GROUP BY p.id, p.idMesa, p.idUsuario, p.fecha, "
	                + "p.estado, p.observacion, m.nombre "
	                + "ORDER BY p.fecha, p.id";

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
	            pedido.setNombreMesa(rs.getString("nombreMesa"));
	            pedido.setTotal(rs.getBigDecimal("total"));

	            lista.add(pedido);
	        }

	    } catch (Exception e) {
	        lista = null;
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
	
}

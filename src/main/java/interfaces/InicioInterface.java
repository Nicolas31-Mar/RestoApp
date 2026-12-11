package interfaces;

import java.math.BigDecimal;
import java.util.ArrayList;

import entidades.Pedido;

public interface InicioInterface {
	
	public BigDecimal obtenerVentasDelDia();

    public int contarPagosDelDia();

    public int contarMesasActivas();

    public int contarMesasEnAtencion();

    public int contarPedidosPorEstado(String estado);

    public ArrayList<Pedido> listarPedidosActivos();
    
}

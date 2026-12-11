package interfaces;

import java.math.BigDecimal;
import java.util.ArrayList;

import entidades.DetallePedido;
import entidades.Pago;
import entidades.Pedido;

public interface PagoInterface {
	
	public ArrayList<Pedido> listarPedidosPorCobrar();

    public ArrayList<DetallePedido> listarDetallePedido(int idPedido);

    public BigDecimal calcularTotal(int idPedido);

    public int registrarPago(Pago pago);
}

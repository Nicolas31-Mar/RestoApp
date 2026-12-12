package interfaces;

import java.util.List;

import entidades.Pedido;
import entidades.DetallePedido;
import entidades.PedidoVista;

public interface PedidoInterface {

    public List<PedidoVista> listarActivos();

    public int guardar(Pedido pedido, List<DetallePedido> detalles);

    public int actualizarEstado(int idPedido, String estado);

}

package interfaces;

import java.util.List;
import entidades.Mesa;

public interface MesaInterface {

    // Consultar todas las mesas
    public List<Mesa> listar();

    // Registrar una mesa
    public int registrar(Mesa mesa);

    // Editar una mesa
    public int editar(Mesa mesa);

    // Desactivar una mesa
    public int desactivar(int id);

}


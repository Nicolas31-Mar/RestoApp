package interfaces;

import java.util.List;
import entidades.Plato;

public interface PlatoInterface {

    // Listar todos los platos
    public List<Plato> listar();

    // Registrar un plato
    public int registrar(Plato plato);

    // Actualizar un plato
    public int editar(Plato plato);

    // Desactivar un plato
    public int desactivar(int id);

}

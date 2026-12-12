package interfaces;

import java.util.List;
import entidades.Usuario;

public interface UsuarioInterface {

    public List<Usuario> listar();

    public Usuario buscar(int id);

    public boolean registrar(Usuario usuario, String password);

    public boolean actualizar(Usuario usuario, String password);

    public boolean cambiarEstado(int id, boolean activo);
}
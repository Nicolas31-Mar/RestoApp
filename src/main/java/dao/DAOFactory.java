package dao;

import interfaces.LoginInterface;
import interfaces.PagoInterface;
import interfaces.InicioInterface;
import interfaces.UsuarioInterface;
import interfaces.MesaInterface;
import interfaces.PlatoInterface;
import interfaces.PedidoInterface;

public abstract class DAOFactory {

    public static final int MYSQL = 1;

    public abstract LoginInterface getLogin();

    public abstract PagoInterface getPago();

    public abstract InicioInterface getInicio();

    public abstract UsuarioInterface getUsuario();

    // Modulo de Arturo: Pedidos, atencion y cocina
    public abstract MesaInterface getMesa();

    public abstract PlatoInterface getPlato();

    public abstract PedidoInterface getPedido();

    public static DAOFactory getDaoFactory(int tipo) {
        switch (tipo) {
            case MYSQL:
                return new MySQLDAOFactory();

            default:
                return null;
        }
    }
}
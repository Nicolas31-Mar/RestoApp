package dao;

import interfaces.LoginInterface;
import interfaces.PagoInterface;
import interfaces.InicioInterface;
import interfaces.UsuarioInterface;


public abstract class DAOFactory {
	public static final int MYSQL = 1;

    public abstract LoginInterface getLogin();
    
    public abstract PagoInterface getPago();
    
    public abstract InicioInterface getInicio();
    
    public abstract UsuarioInterface getUsuario();

    public static DAOFactory getDaoFactory(int tipo) {

        switch (tipo) {
            case MYSQL:
                return new MySQLDAOFactory();

            default:
                return null;
        }
    }
    
}

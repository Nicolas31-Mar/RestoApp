package dao;

import interfaces.LoginInterface;

public abstract class DAOFactory {
	public static final int MYSQL = 1;

    public abstract LoginInterface getLogin();

    public static DAOFactory getDaoFactory(int tipo) {

        switch (tipo) {
            case MYSQL:
                return new MySQLDAOFactory();

            default:
                return null;
        }
    }
}

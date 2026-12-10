package database;

import java.sql.Connection;

public class TestConexion {

    public static void main(String[] args) throws Exception {

        Connection cn = MysqlConexion.getConexion();

        if (cn != null) {
            System.out.println("Conexión correcta con restaurapp.");
            cn.close();
        } else {
            System.out.println("No se pudo conectar con MySQL.");
        }
    }
}
package modelos;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

import database.MysqlConexion;
import entidades.Usuario;
import interfaces.LoginInterface;

public class LoginModel implements LoginInterface {
	
	@Override
    public Usuario verificarLogin(String correo, String clave) {

        Usuario usuario = null;
        Connection cn = null;
        PreparedStatement ps = null;
        ResultSet rs = null;

        try {
            cn = MysqlConexion.getConexion();

            String sql = "SELECT u.id, p.nombre, p.apellidos, "
                    + "u.correo, r.nombre AS rol, u.activo "
                    + "FROM usuario AS u "
                    + "INNER JOIN persona AS p ON u.idPersona = p.id "
                    + "INNER JOIN rol AS r ON u.idRol = r.id "
                    + "WHERE u.correo = ? AND u.password = ? "
                    + "AND u.activo = 1";

            ps = cn.prepareStatement(sql);

            ps.setString(1, correo);
            ps.setString(2, clave);

            rs = ps.executeQuery();

            if (rs.next()) {
                usuario = new Usuario();

                usuario.setId(rs.getInt("id"));
                usuario.setNombre(rs.getString("nombre"));
                usuario.setApellidos(rs.getString("apellidos"));
                usuario.setCorreo(rs.getString("correo"));
                usuario.setRol(rs.getString("rol"));
                usuario.setActivo(rs.getBoolean("activo"));
            }

        } catch (Exception e) {
            e.printStackTrace();

        } finally {
            try {
                if (rs != null) {
                    rs.close();
                }

                if (ps != null) {
                    ps.close();
                }

                if (cn != null) {
                    cn.close();
                }

            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        return usuario;
    }
}

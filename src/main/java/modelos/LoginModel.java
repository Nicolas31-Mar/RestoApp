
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

        if (correo == null || correo.trim().isEmpty()
                || clave == null || clave.isEmpty()) {
            return null;
        }

        Usuario usuario = null;

        String sql = "SELECT u.id, p.nombre, p.apellidos, "
                + "u.correo, u.password, r.nombre AS rol, u.activo "
                + "FROM usuario AS u "
                + "INNER JOIN persona AS p ON u.idPersona = p.id "
                + "INNER JOIN rol AS r ON u.idRol = r.id "
                + "WHERE u.correo = ? AND u.activo = 1";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return null;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, correo.trim());

                try (ResultSet rs = ps.executeQuery()) {

                    if (rs.next()) {

                        String passwordGuardada =
                                rs.getString("password");

                        if (clave.equals(passwordGuardada)) {

                            usuario = new Usuario();

                            usuario.setId(rs.getInt("id"));
                            usuario.setNombre(rs.getString("nombre"));
                            usuario.setApellidos(rs.getString("apellidos"));
                            usuario.setCorreo(rs.getString("correo"));
                            usuario.setRol(rs.getString("rol"));
                            usuario.setActivo(rs.getBoolean("activo"));
                        }
                    }
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return usuario;
    }
}

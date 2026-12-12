
package modelos;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

import database.MysqlConexion;
import entidades.Usuario;
import interfaces.UsuarioInterface;

public class UsuarioModel implements UsuarioInterface {

    @Override
    public List<Usuario> listar() {

        List<Usuario> lista = new ArrayList<>();

        String sql = "SELECT u.id, p.nombre, p.apellidos, "
                + "u.correo, r.nombre AS rol, u.activo "
                + "FROM usuario u "
                + "INNER JOIN persona p ON u.idPersona = p.id "
                + "INNER JOIN rol r ON u.idRol = r.id "
                + "ORDER BY p.apellidos, p.nombre";

        try (Connection cn = MysqlConexion.getConexion();
             PreparedStatement ps = cn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {

                Usuario usuario = new Usuario();

                usuario.setId(rs.getInt("id"));
                usuario.setNombre(rs.getString("nombre"));
                usuario.setApellidos(rs.getString("apellidos"));
                usuario.setCorreo(rs.getString("correo"));
                usuario.setRol(rs.getString("rol"));
                usuario.setActivo(rs.getBoolean("activo"));

                lista.add(usuario);
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return lista;
    }

    @Override
    public Usuario buscar(int id) {

        String sql = "SELECT u.id, p.nombre, p.apellidos, "
                + "u.correo, r.nombre AS rol, u.activo "
                + "FROM usuario u "
                + "INNER JOIN persona p ON u.idPersona = p.id "
                + "INNER JOIN rol r ON u.idRol = r.id "
                + "WHERE u.id = ?";

        try (Connection cn = MysqlConexion.getConexion();
             PreparedStatement ps = cn.prepareStatement(sql)) {

            ps.setInt(1, id);

            try (ResultSet rs = ps.executeQuery()) {

                if (rs.next()) {

                    Usuario usuario = new Usuario();

                    usuario.setId(rs.getInt("id"));
                    usuario.setNombre(rs.getString("nombre"));
                    usuario.setApellidos(rs.getString("apellidos"));
                    usuario.setCorreo(rs.getString("correo"));
                    usuario.setRol(rs.getString("rol"));
                    usuario.setActivo(rs.getBoolean("activo"));

                    return usuario;
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return null;
    }


    private int buscarIdRol(Connection cn, String nombreRol)
            throws SQLException {

        String sql = "SELECT id FROM rol WHERE nombre = ?";

        try (PreparedStatement ps = cn.prepareStatement(sql)) {

            ps.setString(1, nombreRol);

            try (ResultSet rs = ps.executeQuery()) {

                if (rs.next()) {
                    return rs.getInt("id");
                }
            }
        }

        return 0;
    }

    @Override
    public boolean registrar(Usuario usuario, String password) {

    	if (usuario == null || password == null
    	        || password.trim().isEmpty()
    	        || usuario.getNombre() == null
    	        || usuario.getNombre().trim().isEmpty()
    	        || usuario.getCorreo() == null
    	        || usuario.getCorreo().trim().isEmpty()
    	        || usuario.getRol() == null
    	        || usuario.getRol().trim().isEmpty()) {
    	    return false;
    	}

        Connection cn = null;

        try {

            cn = MysqlConexion.getConexion();

            if (cn == null) {
                return false;
            }

            cn.setAutoCommit(false);

            int idRol = buscarIdRol(cn, usuario.getRol());

            if (idRol == 0) {
                throw new SQLException("El rol seleccionado no existe.");
            }

            String sqlPersona =
                    "INSERT INTO persona (nombre, apellidos) VALUES (?, ?)";

            int idPersona;

            try (PreparedStatement ps = cn.prepareStatement(
                    sqlPersona, Statement.RETURN_GENERATED_KEYS)) {

                ps.setString(1, usuario.getNombre());
                ps.setString(2, usuario.getApellidos() == null
                        ? "" : usuario.getApellidos());

                ps.executeUpdate();

                try (ResultSet rs = ps.getGeneratedKeys()) {

                    if (!rs.next()) {
                        throw new SQLException(
                                "No se pudo obtener el ID de la persona.");
                    }

                    idPersona = rs.getInt(1);
                }
            }

            String passwordGuardada = password;

            String sqlUsuario =
                    "INSERT INTO usuario "
                    + "(correo, password, idPersona, idRol, activo) "
                    + "VALUES (?, ?, ?, ?, ?)";

            try (PreparedStatement ps = cn.prepareStatement(sqlUsuario)) {

                ps.setString(1, usuario.getCorreo());
                ps.setString(2, passwordGuardada);
                ps.setInt(3, idPersona);
                ps.setInt(4, idRol);
                ps.setBoolean(5, true);

                ps.executeUpdate();
            }

            cn.commit();

            return true;

        } catch (Exception e) {

            if (cn != null) {
                try {
                    cn.rollback();
                } catch (SQLException error) {
                    error.printStackTrace();
                }
            }

            e.printStackTrace();
            return false;

        } finally {

            if (cn != null) {
                try {
                    cn.close();
                } catch (SQLException e) {
                    e.printStackTrace();
                }
            }
        }
    }

    @Override
    public boolean actualizar(Usuario usuario, String password) {

        if (usuario == null || usuario.getId() <= 0) {
            return false;
        }

        Connection cn = null;

        try {

            cn = MysqlConexion.getConexion();

            if (cn == null) {
                return false;
            }

            cn.setAutoCommit(false);

            int idRol = buscarIdRol(cn, usuario.getRol());

            if (idRol == 0) {
                throw new SQLException("El rol seleccionado no existe.");
            }

            String sqlPersona =
                    "UPDATE persona p "
                    + "INNER JOIN usuario u ON p.id = u.idPersona "
                    + "SET p.nombre = ?, p.apellidos = ? "
                    + "WHERE u.id = ?";

             try (PreparedStatement ps = cn.prepareStatement(sqlPersona)) {

            	    ps.setString(1, usuario.getNombre());
            	    ps.setString(2, usuario.getApellidos() == null
            	            ? "" : usuario.getApellidos());
            	    ps.setInt(3, usuario.getId());

            	    if (ps.executeUpdate() != 1) {
            	        throw new SQLException("No se encontró la persona.");
            	    }
            	}

             String sqlUsuario;

             if (password != null && !password.trim().isEmpty()) {

                 if (password.length() < 8) {
                     throw new SQLException(
                             "La contraseña debe tener al menos 8 caracteres.");
                 }

                 sqlUsuario =
                         "UPDATE usuario SET correo = ?, idRol = ?, "
                         + "activo = ?, password = ? WHERE id = ?";

                 try (PreparedStatement ps = cn.prepareStatement(sqlUsuario)) {

                     ps.setString(1, usuario.getCorreo());
                     ps.setInt(2, idRol);
                     ps.setBoolean(3, usuario.isActivo());
                     ps.setString(4, password);
                     ps.setInt(5, usuario.getId());

                     if (ps.executeUpdate() != 1) {
                         throw new SQLException("No se encontró el usuario.");
                     }
                 }

             } else {

                 sqlUsuario =
                         "UPDATE usuario SET correo = ?, idRol = ?, activo = ? "
                         + "WHERE id = ?";

                 try (PreparedStatement ps = cn.prepareStatement(sqlUsuario)) {

                     ps.setString(1, usuario.getCorreo());
                     ps.setInt(2, idRol);
                     ps.setBoolean(3, usuario.isActivo());
                     ps.setInt(4, usuario.getId());

                     if (ps.executeUpdate() != 1) {
                         throw new SQLException("No se encontró el usuario.");
                     }
                 }
             }
             
            cn.commit();

            return true;

        } catch (Exception e) {

            if (cn != null) {
                try {
                    cn.rollback();
                } catch (SQLException error) {
                    error.printStackTrace();
                }
            }

            e.printStackTrace();
            return false;

        } finally {

            if (cn != null) {
                try {
                    cn.close();
                } catch (SQLException e) {
                    e.printStackTrace();
                }
            }
        }
    }

    @Override
    public boolean cambiarEstado(int id, boolean activo) {

        String sql = "UPDATE usuario SET activo = ? WHERE id = ?";

        try (Connection cn = MysqlConexion.getConexion();
             PreparedStatement ps = cn.prepareStatement(sql)) {

            ps.setBoolean(1, activo);
            ps.setInt(2, id);

            return ps.executeUpdate() == 1;

        } catch (Exception e) {
            e.printStackTrace();
        }

        return false;
    }
}

package modelos;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

import database.MysqlConexion;
import entidades.Plato;
import interfaces.PlatoInterface;

public class PlatoModel implements PlatoInterface {

    @Override
    public List<Plato> listar() {

        List<Plato> lista = new ArrayList<>();

        String sql = "SELECT id, nombre, categoria, precio, activo "
                + "FROM plato ORDER BY nombre";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return lista;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {

                while (rs.next()) {

                    Plato plato = new Plato();

                    plato.setId(rs.getInt("id"));
                    plato.setNombre(rs.getString("nombre"));
                    plato.setCategoria(rs.getString("categoria"));
                    plato.setPrecio(rs.getBigDecimal("precio"));
                    plato.setActivo(rs.getBoolean("activo"));

                    lista.add(plato);
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return lista;
    }

    @Override
    public int registrar(Plato plato) {

        String sql = "INSERT INTO plato "
                + "(nombre, categoria, precio, activo) "
                + "VALUES (?, ?, ?, ?)";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, plato.getNombre());
                ps.setString(2, plato.getCategoria());
                ps.setBigDecimal(3, plato.getPrecio());
                ps.setBoolean(4, plato.isActivo());

                return ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return 0;
    }

    @Override
    public int editar(Plato plato) {

        String sql = "UPDATE plato SET nombre = ?, categoria = ?, "
                + "precio = ?, activo = ? WHERE id = ?";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, plato.getNombre());
                ps.setString(2, plato.getCategoria());
                ps.setBigDecimal(3, plato.getPrecio());
                ps.setBoolean(4, plato.isActivo());
                ps.setInt(5, plato.getId());

                return ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return 0;
    }

    @Override
    public int desactivar(int id) {

        String sql = "UPDATE plato SET activo = FALSE WHERE id = ?";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setInt(1, id);

                return ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return 0;
    }
}

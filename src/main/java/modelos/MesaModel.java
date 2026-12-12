package modelos;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

import database.MysqlConexion;
import entidades.Mesa;
import interfaces.MesaInterface;

public class MesaModel implements MesaInterface {

    // READ: listar todas las mesas
    @Override
    public List<Mesa> listar() {

        List<Mesa> lista = new ArrayList<>();

        String sql = "SELECT id, nombre, zona, capacidad, activo "
                   + "FROM mesa ORDER BY id";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return lista;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {

                while (rs.next()) {

                    Mesa mesa = new Mesa();

                    mesa.setId(rs.getInt("id"));
                    mesa.setNombre(rs.getString("nombre"));
                    mesa.setZona(rs.getString("zona"));
                    mesa.setCapacidad(rs.getInt("capacidad"));
                    mesa.setActivo(rs.getBoolean("activo"));

                    lista.add(mesa);
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return lista;
    }

    // CREATE: registrar una mesa
    @Override
    public int registrar(Mesa mesa) {

        String sql = "INSERT INTO mesa "
                   + "(nombre, zona, capacidad, activo) "
                   + "VALUES (?, ?, ?, ?)";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, mesa.getNombre());
                ps.setString(2, mesa.getZona());
                ps.setInt(3, mesa.getCapacidad());
                ps.setBoolean(4, mesa.isActivo());

                return ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return 0;
    }

    // UPDATE: editar una mesa
    @Override
    public int editar(Mesa mesa) {

        String sql = "UPDATE mesa "
                   + "SET nombre = ?, zona = ?, capacidad = ?, activo = ? "
                   + "WHERE id = ?";

        try (Connection cn = MysqlConexion.getConexion()) {

            if (cn == null) {
                return 0;
            }

            try (PreparedStatement ps = cn.prepareStatement(sql)) {

                ps.setString(1, mesa.getNombre());
                ps.setString(2, mesa.getZona());
                ps.setInt(3, mesa.getCapacidad());
                ps.setBoolean(4, mesa.isActivo());
                ps.setInt(5, mesa.getId());

                return ps.executeUpdate();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        return 0;
    }

    // DELETE lógico: desactivar una mesa
    @Override
    public int desactivar(int id) {

        String sql = "UPDATE mesa SET activo = FALSE WHERE id = ?";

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

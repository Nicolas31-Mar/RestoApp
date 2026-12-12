package dao;

import interfaces.LoginInterface;
import interfaces.PagoInterface;
import interfaces.InicioInterface;
import interfaces.UsuarioInterface;
import interfaces.MesaInterface;
import interfaces.PlatoInterface;
import interfaces.PedidoInterface;

import modelos.LoginModel;
import modelos.PagoModel;
import modelos.InicioModel;
import modelos.UsuarioModel;
import modelos.MesaModel;
import modelos.PlatoModel;
import modelos.PedidoModel;

public class MySQLDAOFactory extends DAOFactory {

    @Override
    public LoginInterface getLogin() {
        return new LoginModel();
    }

    @Override
    public PagoInterface getPago() {
        return new PagoModel();
    }

    @Override
    public InicioInterface getInicio() {
        return new InicioModel();
    }

    @Override
    public UsuarioInterface getUsuario() {
        return new UsuarioModel();
    }

    // Modulo de Arturo
    @Override
    public MesaInterface getMesa() {
        return new MesaModel();
    }

    @Override
    public PlatoInterface getPlato() {
        return new PlatoModel();
    }

    @Override
    public PedidoInterface getPedido() {
        return new PedidoModel();
    }
}
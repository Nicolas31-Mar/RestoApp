package dao;

import interfaces.LoginInterface;
import modelos.LoginModel;

import interfaces.PagoInterface;
import modelos.PagoModel;

import interfaces.InicioInterface;
import modelos.InicioModel;

import interfaces.UsuarioInterface;
import modelos.UsuarioModel;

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
}

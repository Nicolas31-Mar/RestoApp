package servlet;


import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;

import dao.DAOFactory;
import entidades.DetallePedido;
import entidades.Pedido;
import entidades.Pago;
import entidades.Usuario;

import interfaces.PagoInterface;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

/**
 * Servlet implementation class PagoServlet
 */
@WebServlet("/PagoServlet")
public class PagoServlet extends HttpServlet {
	private static final long serialVersionUID = 1L;
       
    /**
     * @see HttpServlet#HttpServlet()
     */
    public PagoServlet() {
        super();
        // TODO Auto-generated constructor stub
    }

	/**
	 * @see HttpServlet#doGet(HttpServletRequest request, HttpServletResponse response)
	 */
	protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
		 
		HttpSession session = request.getSession(false);

	        if (session == null
	                || session.getAttribute("usuario") == null) {

	            response.sendRedirect(
	                    request.getContextPath() + "/login.jsp");
	            return;
	        }

	        DAOFactory dao = DAOFactory.getDaoFactory(DAOFactory.MYSQL);
	        PagoInterface pagos = dao.getPago();

	        
	        ArrayList<Pedido> pedidos = pagos.listarPedidosPorCobrar();

	        Pedido pedidoSeleccionado = null;

	        String parametro = request.getParameter("idPedido");

	        if (parametro == null || parametro.isBlank()) {

	            if (!pedidos.isEmpty()) {
	                pedidoSeleccionado = pedidos.get(0);
	            }

	        } else {

	            int idPedido;

	            try {
	                idPedido = Integer.parseInt(parametro);

	                if (idPedido <= 0) {
	                    response.sendError(400, "El pedido no es válido.");
	                    return;
	                }

	            } catch (NumberFormatException e) {
	                response.sendError(400, "El pedido no es válido.");
	                return;
	            }

	            for (Pedido pedido : pedidos) {
	                if (pedido.getId() == idPedido) {
	                    pedidoSeleccionado = pedido;
	                    break;
	                }
	            }

	            if (pedidoSeleccionado == null) {
	                request.setAttribute("mensaje",
	                        "El pedido ya no está disponible para cobrar.");
	            }
	        }

	        ArrayList<DetallePedido> detalles =
	                new ArrayList<DetallePedido>();

	        BigDecimal total = BigDecimal.ZERO;

	        if (pedidoSeleccionado != null) {

	            int idPedido = pedidoSeleccionado.getId();

	            detalles = pagos.listarDetallePedido(idPedido);
	            total = pagos.calcularTotal(idPedido);

	            if (total == null) {
	                response.sendError(500,
	                        "No se pudo consultar el total del pedido.");
	                return;
	            }
	        }

	        request.setAttribute("pedidos", pedidos);
	        request.setAttribute("pedidoSeleccionado", pedidoSeleccionado);
	        request.setAttribute("detalles", detalles);
	        request.setAttribute("total", total);
	        
	        String exito = (String) session.getAttribute("pagoExito");

	        if (exito != null) {
	            request.setAttribute("exito", exito);
	            session.removeAttribute("pagoExito");
	        }
	        
	        request.getRequestDispatcher("/cobro.jsp")
	                .forward(request, response);
	    }

	/**
	 * @see HttpServlet#doPost(HttpServletRequest request, HttpServletResponse response)
	 */
	protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
		
		request.setCharacterEncoding("UTF-8");

	    // Comprobamos que exista una sesión iniciada.
	    HttpSession session = request.getSession(false);

	    if (session == null
	            || session.getAttribute("usuario") == null) {

	        response.sendRedirect(
	                request.getContextPath() + "/login.jsp");
	        return;
	    }

	    // Solo estos roles pueden registrar cobros.
	    Usuario usuario = (Usuario) session.getAttribute("usuario");

	    if (!"Administrador".equalsIgnoreCase(usuario.getRol())
	            && !"Cajero".equalsIgnoreCase(usuario.getRol())) {

	        response.sendError(403,
	                "No tienes permiso para registrar pagos.");
	        return;
	    }

	    int idPedido;

	    try {
	        idPedido = Integer.parseInt(
	                request.getParameter("idPedido"));

	        if (idPedido <= 0) {
	            response.sendError(400, "El pedido no es válido.");
	            return;
	        }

	    } catch (NumberFormatException e) {
	        response.sendError(400, "El pedido no es válido.");
	        return;
	    }

	    String metodo = request.getParameter("payment-method");

	    if (!"Efectivo".equals(metodo)
	            && !"Tarjeta".equals(metodo)) {

	        request.setAttribute("mensaje",
	                "Selecciona un método de pago válido.");

	        doGet(request, response);
	        return;
	    }

	    Pago pago = new Pago();

	    pago.setIdPedido(idPedido);
	    pago.setMetodo(metodo);

	    if ("Efectivo".equals(metodo)) {

	        String textoRecibido = request.getParameter("received");

	        if (textoRecibido == null || textoRecibido.isBlank()) {

	            request.setAttribute("mensaje",
	                    "Ingresa el efectivo recibido.");

	            doGet(request, response);
	            return;
	        }

	        try {
	            BigDecimal recibido =
	                    new BigDecimal(textoRecibido.trim());

	            if (recibido.compareTo(BigDecimal.ZERO) <= 0
	                    || recibido.scale() > 2) {

	                request.setAttribute("mensaje",
	                        "Ingresa un importe positivo con máximo dos decimales.");

	                doGet(request, response);
	                return;
	            }

	            pago.setRecibido(recibido);

	        } catch (NumberFormatException e) {

	            request.setAttribute("mensaje",
	                    "El efectivo recibido debe ser un número válido.");

	            doGet(request, response);
	            return;
	        }
	    }

	    DAOFactory dao = DAOFactory.getDaoFactory(DAOFactory.MYSQL);
	    PagoInterface pagos = dao.getPago();

	    int resultado = pagos.registrarPago(pago);

	    if (resultado == 1) {

	        session.setAttribute("pagoExito",
	                "Pago registrado correctamente.");

	        response.sendRedirect(
	                request.getContextPath() + "/PagoServlet");

	    } else {

	        request.setAttribute("mensaje",
	                "No se pudo registrar el pago. Comprueba que el pedido "
	                + "siga pendiente de cobro y que el efectivo sea suficiente.");

	        doGet(request, response);
	    }
		
	}

}

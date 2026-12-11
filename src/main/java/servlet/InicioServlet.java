package servlet;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;

import dao.DAOFactory;
import entidades.Pedido;
import interfaces.InicioInterface;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

/**
 * Servlet implementation class InicioServlet
 */
@WebServlet("/InicioServlet")
public class InicioServlet extends HttpServlet {
	private static final long serialVersionUID = 1L;
       
    /**
     * @see HttpServlet#HttpServlet()
     */
    public InicioServlet() {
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
        InicioInterface inicio = dao.getInicio();

        BigDecimal ventasDia = inicio.obtenerVentasDelDia();

        int pagosDia = inicio.contarPagosDelDia();

        int mesasActivas = inicio.contarMesasActivas();

        int mesasEnAtencion = inicio.contarMesasEnAtencion();

        int pendientes =
                inicio.contarPedidosPorEstado("Pendiente");

        int enPreparacion =
                inicio.contarPedidosPorEstado("En preparación");

        int listos =
                inicio.contarPedidosPorEstado("Listo");

        ArrayList<Pedido> pedidosActivos =
                inicio.listarPedidosActivos();

       
        if (ventasDia == null
                || pagosDia < 0
                || mesasActivas < 0
                || mesasEnAtencion < 0
                || pendientes < 0
                || enPreparacion < 0
                || listos < 0
                || pedidosActivos == null) {

            response.sendError(500,
                    "No se pudieron cargar los datos del inicio.");
            return;
        }

        int mesasDisponibles = mesasActivas - mesasEnAtencion;

        int pedidosCocina = pendientes + enPreparacion + listos;

        String fechaHoy = LocalDate.now().format(
                DateTimeFormatter.ofPattern("dd/MM/yyyy"));

        request.setAttribute("ventasDia", ventasDia);
        request.setAttribute("pagosDia", pagosDia);

        request.setAttribute("mesasActivas", mesasActivas);
        request.setAttribute("mesasEnAtencion", mesasEnAtencion);
        request.setAttribute("mesasDisponibles", mesasDisponibles);

        request.setAttribute("pendientes", pendientes);
        request.setAttribute("enPreparacion", enPreparacion);
        request.setAttribute("listos", listos);
        request.setAttribute("pedidosCocina", pedidosCocina);

        request.setAttribute("pedidosActivos", pedidosActivos);
        request.setAttribute("fechaHoy", fechaHoy);

        request.getRequestDispatcher("/inicio.jsp")
                .forward(request, response);
 
	}

	/**
	 * @see HttpServlet#doPost(HttpServletRequest request, HttpServletResponse response)
	 */
	protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
		// TODO Auto-generated method stub
		doGet(request, response);
	}

}

package servlet;

import dao.DAOFactory;
import entidades.Usuario;
import interfaces.LoginInterface;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;

/**
 * Servlet implementation class AtencionServlet
 */
@WebServlet("/LoginServlet")
public class LoginServlet extends HttpServlet {
	private static final long serialVersionUID = 1L;
       
    /**
     * @see HttpServlet#HttpServlet()
     */
    public LoginServlet() {
        super();
        // TODO Auto-generated constructor stub
    }

	/**
	 * @see HttpServlet#doGet(HttpServletRequest request, HttpServletResponse response)
	 */
	protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
		request.getRequestDispatcher("/login.jsp").forward(request, response);
	}

	/**
	 * @see HttpServlet#doPost(HttpServletRequest request, HttpServletResponse response)
	 */
	protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
		request.setCharacterEncoding("UTF-8");

        String correo = request.getParameter("email");
        String clave = request.getParameter("password");

        DAOFactory dao = DAOFactory.getDaoFactory(DAOFactory.MYSQL);
        LoginInterface login = dao.getLogin();

        Usuario usuario = login.verificarLogin(correo, clave);

        if (usuario != null) {

            HttpSession session = request.getSession();
            request.changeSessionId();

            session.setAttribute("usuario", usuario);
            session.setMaxInactiveInterval(1800);

            response.sendRedirect(
                    request.getContextPath() + "/inicio.jsp");

        } else {

            request.setAttribute("mensaje",
                    "No se pudo iniciar sesión. Verifica tus credenciales.");

            request.getRequestDispatcher("/login.jsp")
                    .forward(request, response);
        }
	}

}

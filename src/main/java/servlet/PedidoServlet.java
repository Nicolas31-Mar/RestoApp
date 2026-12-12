package servlet;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import dao.DAOFactory;

import entidades.Usuario;
import entidades.Pedido;
import entidades.DetallePedido;
import entidades.PedidoVista;
import entidades.DetallePedidoVista;

import interfaces.PedidoInterface;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/PedidoServlet")
public class PedidoServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private PedidoInterface obtenerModelo() {

        DAOFactory dao = DAOFactory.getDaoFactory(DAOFactory.MYSQL);

        return dao.getPedido();
    }

    private Usuario obtenerUsuario(HttpServletRequest request) {

        HttpSession session = request.getSession(false);

        if (session == null) {
            return null;
        }

        return (Usuario) session.getAttribute("usuario");
    }

    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        if (obtenerUsuario(request) == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        try {

            List<PedidoVista> pedidos = obtenerModelo().listarActivos();

            StringBuilder json = new StringBuilder("[");
            boolean primero = true;

            for (PedidoVista pedido : pedidos) {

                if (!primero) {
                    json.append(",");
                }

                json.append("{")
                    .append("\"id\":").append(pedido.getId()).append(",")
                    .append("\"tableId\":").append(pedido.getIdMesa()).append(",")
                    .append("\"tableName\":\"").append(escapar(pedido.getNombreMesa())).append("\",")
                    .append("\"createdAt\":\"").append(pedido.getFecha() == null
                            ? "" : pedido.getFecha().toString()).append("\",")
                    .append("\"status\":\"").append(escapar(pedido.getEstado())).append("\",")
                    .append("\"notes\":\"").append(escapar(pedido.getObservacion())).append("\",")
                    .append("\"totalCents\":").append(
                            pedido.getTotal().movePointRight(2).toPlainString()).append(",")
                    .append("\"items\":[");

                boolean primerDetalle = true;

                for (DetallePedidoVista detalle : pedido.getDetalles()) {

                    if (!primerDetalle) {
                        json.append(",");
                    }

                    json.append("{")
                        .append("\"dishId\":").append(detalle.getIdPlato()).append(",")
                        .append("\"name\":\"").append(escapar(detalle.getNombrePlato())).append("\",")
                        .append("\"unitPriceCents\":").append(
                                detalle.getPrecioUnitario()
                                .movePointRight(2).toPlainString()).append(",")
                        .append("\"quantity\":").append(detalle.getCantidad())
                        .append("}");

                    primerDetalle = false;
                }

                json.append("]}");

                primero = false;
            }

            json.append("]");

            response.getWriter().write(json.toString());

        } catch (Exception e) {

            e.printStackTrace();

            response.sendError(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "No se pudieron consultar los pedidos.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        request.setCharacterEncoding("UTF-8");

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        Usuario usuario = obtenerUsuario(request);

        if (usuario == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        String accion = request.getParameter("accion");

        if ("registrar".equals(accion)) {

            registrarPedido(request, response, usuario);

        } else if ("estado".equals(accion)) {

            actualizarEstado(request, response);

        } else {

            response.sendError(
                    HttpServletResponse.SC_BAD_REQUEST,
                    "Acción no válida.");
        }
    }

    private void registrarPedido(HttpServletRequest request,
            HttpServletResponse response,
            Usuario usuario) throws IOException {

        try {

            int idMesa = Integer.parseInt(request.getParameter("idMesa"));

            String observacion = request.getParameter("observacion");

            String[] idsPlatos = request.getParameterValues("idPlato");
            String[] cantidades = request.getParameterValues("cantidad");
            String[] precios = request.getParameterValues("precioUnitario");

            if (idsPlatos == null || cantidades == null || precios == null
                    || idsPlatos.length == 0
                    || idsPlatos.length != cantidades.length
                    || idsPlatos.length != precios.length) {

                response.sendError(
                        HttpServletResponse.SC_BAD_REQUEST,
                        "Los detalles del pedido son incorrectos.");

                return;
            }

            Pedido pedido = new Pedido();

            pedido.setIdMesa(idMesa);
            pedido.setIdUsuario(usuario.getId());
            pedido.setEstado("Pendiente");
            pedido.setObservacion(observacion);

            List<DetallePedido> detalles = new ArrayList<>();

            for (int i = 0; i < idsPlatos.length; i++) {

                int idPlato = Integer.parseInt(idsPlatos[i]);
                int cantidad = Integer.parseInt(cantidades[i]);

                BigDecimal precio =
                        new BigDecimal(precios[i]);

                if (idPlato <= 0 || cantidad <= 0
                        || precio.compareTo(BigDecimal.ZERO) < 0) {

                    response.sendError(
                            HttpServletResponse.SC_BAD_REQUEST,
                            "Hay productos con datos inválidos.");

                    return;
                }

                DetallePedido detalle = new DetallePedido();

                detalle.setIdPlato(idPlato);
                detalle.setCantidad(cantidad);
                detalle.setPrecioUnitario(precio);

                detalles.add(detalle);
            }

            int idPedido = obtenerModelo().guardar(pedido, detalles);

            if (idPedido > 0) {

                response.setStatus(HttpServletResponse.SC_CREATED);

                response.getWriter().write(
                        "{\"success\":true,\"idPedido\":" + idPedido + "}");

            } else {

                response.sendError(
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "No se pudo registrar el pedido.");
            }

        } catch (NumberFormatException e) {

            response.sendError(
                    HttpServletResponse.SC_BAD_REQUEST,
                    "Los datos numéricos son incorrectos.");

        } catch (Exception e) {

            e.printStackTrace();

            response.sendError(
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Ocurrió un error al registrar el pedido.");
        }
    }

    private void actualizarEstado(HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        try {

            int idPedido = Integer.parseInt(
                    request.getParameter("idPedido"));

            String estado = request.getParameter("estado");

            int resultado = obtenerModelo().actualizarEstado(
                    idPedido, estado);

            if (resultado > 0) {

                response.getWriter().write(
                        "{\"success\":true}");

            } else {

                response.sendError(
                        HttpServletResponse.SC_BAD_REQUEST,
                        "No se pudo actualizar el estado.");
            }

        } catch (NumberFormatException e) {

            response.sendError(
                    HttpServletResponse.SC_BAD_REQUEST,
                    "El ID del pedido no es válido.");
        }
    }

    private String escapar(String texto) {

        if (texto == null) {
            return "";
        }

        return texto.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r");
    }
}

<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ page import="java.util.Set" %>
<%
    // Conserva los enlaces anteriores. Las vistas también se pueden abrir directamente: inicio.jsp, platos.jsp, etc.
    String vista = request.getParameter("vista");
    if (vista == null || vista.isBlank()) vista = "login";
    Set<String> vistas = Set.of("login", "inicio", "platos", "mesas", "usuarios",
        "atencion-mesas", "pedido", "cocina", "cobro", "consultas", "reportes", "consulta-pedidos",
        "consulta-consumo", "reporte-ventas", "reporte-productos");
    if (!vistas.contains(vista)) {
        response.sendError(404, "Vista no encontrada");
        return;
    }
    request.getRequestDispatcher("/" + vista + ".jsp").forward(request, response);
%>

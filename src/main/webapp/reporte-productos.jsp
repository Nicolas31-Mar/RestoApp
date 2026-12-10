<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%
    // Compatibilidad con los enlaces anteriores del proyecto.
    String parametros = request.getQueryString();
    String destino = request.getContextPath() + "/reportes.jsp?tipo=productos";
    if (parametros != null && !parametros.isBlank()) destino += "&" + parametros;
    response.sendRedirect(response.encodeRedirectURL(destino));
%>

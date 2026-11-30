package entidades;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Pago {
    private int id;
    private int idPedido;
    private LocalDateTime fecha;
    private String metodo;
    private BigDecimal importe;
    private BigDecimal recibido;
    private BigDecimal vuelto;

    public Pago() {
    }

    // El id lo asignará MySQL al registrar el dato.
    public Pago(int idPedido, LocalDateTime fecha, String metodo, BigDecimal importe, BigDecimal recibido, BigDecimal vuelto) {
        this.idPedido = idPedido;
        this.fecha = fecha;
        this.metodo = metodo;
        this.importe = importe;
        this.recibido = recibido;
        this.vuelto = vuelto;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(int idPedido) {
        this.idPedido = idPedido;
    }

    public LocalDateTime getFecha() {
        return fecha;
    }

    public void setFecha(LocalDateTime fecha) {
        this.fecha = fecha;
    }

    public String getMetodo() {
        return metodo;
    }

    public void setMetodo(String metodo) {
        this.metodo = metodo;
    }

    public BigDecimal getImporte() {
        return importe;
    }

    public void setImporte(BigDecimal importe) {
        this.importe = importe;
    }

    public BigDecimal getRecibido() {
        return recibido;
    }

    public void setRecibido(BigDecimal recibido) {
        this.recibido = recibido;
    }

    public BigDecimal getVuelto() {
        return vuelto;
    }

    public void setVuelto(BigDecimal vuelto) {
        this.vuelto = vuelto;
    }
}

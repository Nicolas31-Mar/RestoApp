package entidades;

import java.time.LocalDateTime;
import java.math.BigDecimal;

public class Pedido {
    private int id;
    private int idMesa;
    private int idUsuario;
    private LocalDateTime fecha;
    private String estado;
    private String observacion;
    private String nombreMesa;
    private BigDecimal total;

    public Pedido() {
    }

    public Pedido(int idMesa, int idUsuario, LocalDateTime fecha, String estado, String observacion) {
        this.idMesa = idMesa;
        this.idUsuario = idUsuario;
        this.fecha = fecha;
        this.estado = estado;
        this.observacion = observacion;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getIdMesa() {
        return idMesa;
    }

    public void setIdMesa(int idMesa) {
        this.idMesa = idMesa;
    }

    public int getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(int idUsuario) {
        this.idUsuario = idUsuario;
    }

    public LocalDateTime getFecha() {
        return fecha;
    }

    public void setFecha(LocalDateTime fecha) {
        this.fecha = fecha;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getObservacion() {
        return observacion;
    }

    public void setObservacion(String observacion) {
        this.observacion = observacion;
    }
    
    public String getNombreMesa() {
        return nombreMesa;
    }

    public void setNombreMesa(String nombreMesa) {
        this.nombreMesa = nombreMesa;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }
}

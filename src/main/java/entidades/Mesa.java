package entidades;

public class Mesa {
    private int id;
    private String nombre;
    private String zona;
    private int capacidad;
    private boolean activo;

    public Mesa() {
    }

    // El id lo asignará MySQL al registrar el dato.
    public Mesa(String nombre, String zona, int capacidad, boolean activo) {
        this.nombre = nombre;
        this.zona = zona;
        this.capacidad = capacidad;
        this.activo = activo;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getZona() {
        return zona;
    }

    public void setZona(String zona) {
        this.zona = zona;
    }

    public int getCapacidad() {
        return capacidad;
    }

    public void setCapacidad(int capacidad) {
        this.capacidad = capacidad;
    }

    public boolean isActivo() {
        return activo;
    }

    public void setActivo(boolean activo) {
        this.activo = activo;
    }
}

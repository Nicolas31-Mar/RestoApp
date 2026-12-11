var formularioCobro = document.getElementById("payment-form");

if (formularioCobro != null) {

    var metodoCobro = document.getElementById("payment-method");
    var campoEfectivo = document.getElementById("received-field");
    var efectivoRecibido = document.getElementById("received");
    var vueltoCobro = document.getElementById("payment-change");
    var errorCobro = document.getElementById("payment-error");

    var totalCentimos = Math.round(
        Number(formularioCobro.getAttribute("data-total")) * 100
    );

    function actualizarCobro() {

        errorCobro.hidden = true;
        errorCobro.textContent = "";

        efectivoRecibido.setCustomValidity("");
        vueltoCobro.textContent = "S/ 0.00";

        if (metodoCobro.value === "Tarjeta") {

            campoEfectivo.hidden = true;
            efectivoRecibido.required = false;
            efectivoRecibido.disabled = true;

            return;
        }

        campoEfectivo.hidden = false;
        efectivoRecibido.disabled = false;
        efectivoRecibido.required = true;

        if (efectivoRecibido.value === "") {
            return;
        }

        var recibidoCentimos = Math.round(
            Number(efectivoRecibido.value) * 100
        );

        if (!Number.isFinite(recibidoCentimos)) {

            errorCobro.textContent = "Ingresa un importe válido.";
            errorCobro.hidden = false;

            efectivoRecibido.setCustomValidity(
                "Ingresa un importe válido."
            );

            return;
        }

        if (recibidoCentimos < totalCentimos) {

            var faltante = (totalCentimos - recibidoCentimos) / 100;

            errorCobro.textContent =
                "Efectivo insuficiente. Faltan S/ " + faltante.toFixed(2);

            errorCobro.hidden = false;

            efectivoRecibido.setCustomValidity(
                "El efectivo recibido debe cubrir el total."
            );

            return;
        }

        var vuelto = (recibidoCentimos - totalCentimos) / 100;

        vueltoCobro.textContent = "S/ " + vuelto.toFixed(2);
    }

    efectivoRecibido.oninput = actualizarCobro;
    metodoCobro.onchange = actualizarCobro;

    actualizarCobro();
}
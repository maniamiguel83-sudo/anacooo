/* ============================================================
   ANACO · CONFIGURACIÓN (ÚNICO ARCHIVO QUE DEBES EDITAR)
   ------------------------------------------------------------
   1) Entra a Google Analytics → Administrar → Flujos de datos
      → tu flujo Web → copia el "ID de medición" (empieza por G-).
   2) Reemplaza "G-XXXXXXXXXX" por tu ID real, entre comillas.
   3) Mientras el ID sea "G-XXXXXXXXXX" la tienda funciona en
      MODO SIMULACIÓN: no se envía nada a Google, pero el panel
      "Monitor GA4" muestra los eventos que se enviarían.
   4) DEBUG_MODE: true  → muestra el monitor, escribe en consola y
      activa DebugView en GA4. Cámbialo a false para producción.
   ============================================================ */
window.TIENDA_CONFIG = {
  GA_MEASUREMENT_ID: "G-XXXXXXXXXX",
  DEBUG_MODE: true
};

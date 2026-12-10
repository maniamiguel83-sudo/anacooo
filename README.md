# ANACO · Tienda de simulación académica para laboratorio GA4

Proyecto empresarial de la **Universidad del Tolima (Ibagué, Tolima, diciembre de 2026)**.
**ANACO S.A.S.** (*"Analítica de Comercio Colombiano"*) es una **propuesta del proyecto empresarial** orientada a ofrecer una plataforma SaaS B2B y servicios de analítica predictiva para exportaciones no tradicionales colombianas (cacao y derivados, frutas frescas/procesadas, flores, confecciones y manufacturas seleccionadas; excluye minería y servicios).

> Lema: *"Datos reales que anticipan mercados, predicciones que impulsan exportaciones"*.

Esta tienda web corresponde a una **simulación académica**: **no hay servidor, base de datos ni pagos reales**, no se almacenan datos personales y los pronósticos presentados son datos ilustrativos de demostración que no garantizan resultados comerciales.

## Directivos y equipo fundador
- **Andrés Felipe Cujiño Quiñones**: Co-fundador & Liderazgo Técnico / Arquitectura Cloud
- **Miguel Mania Álvarez**: Co-fundador & Analista de Datos / Modelado Predictivo
- **Diego Fernando Quiñonez Pérez**: Co-fundador & Especialista en Comercio Exterior
- **David Alejandro Vaquiro García**: Co-fundador & Dirección Comercial / Soporte Funcional

## Estructura
```
anaco-tienda/
├── index.html        Portada: hero 3D, demo, catálogo, ejes, comparativa, presentación ejecutiva, vlogs, reseñas, equipo, contacto
├── producto.html     Detalle dinámico (?id=ANA-001 … ANA-005)
├── carrito.html      Cantidades, cupón ANUAL8 (8 %) y resumen de ahorro
├── checkout.html     Checkout en 2 pasos (simulación académica → pasarela de pago simulada)
├── gracias.html      Comprobante de pedido de prueba académica y evento purchase (una sola vez)
├── css/estilos.css   Sistema de diseño, animaciones 3D, responsive y monitor GA4
└── js/
    ├── config.js     ÚNICO archivo que debes editar
    ├── productos.js  Catálogo y utilidades
    ├── carrito.js    Carrito, cupón y totales
    ├── analytics.js  Capa GA4 y monitor de eventos
    ├── escena-3d.js  Módulo visual 3D autocontenido (solo index.html)
    └── index.js · producto.js · carrito-page.js · checkout.js · gracias.js
```

## Probar en local
GA4 necesita `http://`, así que no abras el archivo con doble clic. Opciones:
- Extensión **Live Server** de VS Code o el servidor del IDE (Antigravity), o
- En la carpeta del proyecto: `python -m http.server 5500` y abre `http://localhost:5500`.

## Configurar GA4
1. En [analytics.google.com](https://analytics.google.com) crea una propiedad y un **flujo de datos web**.
2. Copia el **ID de medición** (`G-XXXXXXXXXX`).
3. Pégalo en `js/config.js`:
   ```javascript
   window.TIENDA_CONFIG = {
     GA_MEASUREMENT_ID: "G-TU_ID_REAL",
     DEBUG_MODE: true
   };
   ```
4. Recarga y abre **Administrar → DebugView** en GA4 para ver los eventos en vivo.
5. Marca `purchase` y `generate_lead` como **eventos clave** (conversiones).
6. Para publicar sin el panel de depuración, pon `DEBUG_MODE: false`.

Mientras el ID siga siendo `G-XXXXXXXXXX`, el sitio funciona en **modo simulación**: no envía nada a Google, pero el **Monitor GA4** (esquina inferior derecha) muestra los eventos que se enviarían.

### Eventos medidos
| Evento | Dónde |
|---|---|
| `page_view` | Todas las páginas (automático) |
| `view_section` | Portada, una vez por sección (`section_id`) |
| `select_content` | Botones principales del hero |
| `demo_select_partida`, `demo_change_view`, `demo_simulate` | Demo interactiva |
| `view_item_list`, `filter_catalog`, `select_item` | Catálogo |
| `view_item`, `add_to_cart`, `remove_from_cart` | Detalle, catálogo y carrito |
| `view_cart`, `apply_coupon` | Carrito |
| `begin_checkout`, `add_shipping_info`, `add_payment_info` | Checkout |
| `purchase` | Gracias (una sola vez por `transaction_id`) |
| `vlog_select`, `vlog_play`, `vlog_pause`, `vlog_complete` | Cápsulas |
| `generate_lead` | Formulario de contacto simulado |

Moneda: `COP`. Los artículos llevan `item_id`, `item_name`, `item_brand`, `item_category` (SaaS o Servicio), `item_category2`, `price` y `quantity`.
Sugerencia de dimensiones personalizadas (ámbito evento): `partida`, `vista`, `episode_id`, `section_id`, `servicio_interes`.

### Privacidad
- Ningún parámetro de evento incluye nombre, correo, NIT ni mensajes de formularios.
- Los formularios de contacto y checkout **no guardan nada**. El navegador solo guarda `anaco_carrito`, `anaco_cupon` y `anaco_pedido` (códigos de servicio, cantidades y totales) en `localStorage`.
- El checkout no pide números de tarjeta: solo registra el método simulado.

## Publicar en GitHub + Vercel (gratis)
1. Crea un repositorio en GitHub y sube **el contenido** de `anaco-tienda/` (con `index.html` en la raíz del repo).
   ```
   git init && git add . && git commit -m "ANACO laboratorio GA4"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/anaco-tienda.git
   git push -u origin main
   ```
2. En [vercel.com](https://vercel.com) elige **Add New → Project** e importa el repositorio.
3. Framework Preset: **Other**. Deja vacíos *Build Command* y *Output Directory*.
4. Pulsa **Deploy**. Cada `git push` publica una versión nueva.
5. Si usas dominio propio o `*.vercel.app`, confírmalo en el flujo de datos de GA4 y prueba con DebugView.

## Cupón de prueba
`ANUAL8`: 8 % de descuento sobre el subtotal. El IVA (19 %) se calcula después del descuento.

# ANACO · Tienda ficticia para el laboratorio académico de GA4

Proyecto empresarial de la **Universidad del Tolima (Ibagué, Colombia)**.
**ANACO S.A.S.** (*"Analítica de Comercio Colombiano"*) es una empresa **ficticia** que vende una plataforma SaaS y servicios de analítica predictiva para exportaciones no tradicionales colombianas (cacao, frutas, flores, confecciones y manufacturas).

> Lema: *"Datos reales que anticipan mercados, predicciones que impulsan exportaciones"*.

Todo es de práctica: **no hay servidor, base de datos ni pagos reales**. Los precios, reseñas y cifras son ejemplos académicos.

## Equipo fundador
- Andrés Felipe Cujiño Quiñones: liderazgo técnico y arquitectura cloud
- Miguel Mania Alvarez: analista de datos y modelado predictivo
- Diego Fernando Quiñonez Pérez: comercio exterior
- David Alejandro Vaquiro García: dirección comercial y soporte funcional

## Estructura
```
anaco-tienda/
├── index.html        Portada: hero 3D, demo, catálogo, cómo funciona, por qué ANACO, vlogs, reseñas, equipo, contacto
├── producto.html     Detalle dinámico (?id=ANA-001 … ANA-005)
├── carrito.html      Cantidades, cupón ANUAL8 (8 %) y resumen de ahorro
├── checkout.html     Checkout en 2 pasos (datos ficticios → pago simulado)
├── gracias.html      Factura ficticia y evento purchase (una sola vez)
├── css/estilos.css   Sistema de diseño, animaciones 3D, responsive y monitor GA4
└── js/
    ├── config.js     ÚNICO archivo que debes editar
    ├── productos.js  Catálogo y utilidades
    ├── carrito.js    Carrito, cupón y totales
    ├── analytics.js  Capa GA4 y monitor de eventos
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

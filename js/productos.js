/* ANACO · Catálogo de servicios (propuesta del proyecto empresarial) y utilidades compartidas */
window.ANACO = window.ANACO || {};
ANACO.MONEDA = "COP";
ANACO.fmt = function (n) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
};
ANACO.PRODUCTOS = [
  {
    id: "ANA-001", glyph: "◎", nombre: "Plataforma ANACO 360", tipo: "SaaS", categoria: "Plataforma SaaS",
    sectores: ["Cacao", "Frutas", "Flores", "Confecciones", "Manufacturas"],
    resumen: "Panel en línea con demanda, precios FOB y escenarios de margen por partida arancelaria y mercado destino.",
    precio: 4200000, unidad: "licencia / año",
    alcance: ["Hasta 15 partidas arancelarias monitoreadas", "Series con fuente y fecha (DIAN, DANE, TradeMap, UN Comtrade)", "Proyección a 6 meses con cono de incertidumbre", "Simulador de costo FOB y volumen"],
    entregables: ["Acceso para 3 usuarios", "Tablero de demanda y precios FOB", "Alertas mensuales de variación", "Ficha metodológica con MAPE/WAPE"],
    plazo: "Activación en 3 días hábiles (simulado)", modalidad: "Plataforma web, acceso remoto",
    perfil: "Exportadoras pequeñas y medianas que quieren seguir sus mercados sin armar su propio equipo de datos."
  },
  {
    id: "ANA-002", glyph: "◈", nombre: "Proyección de Demanda por Partida", tipo: "Servicio", categoria: "Proyecciones",
    sectores: ["Cacao", "Frutas", "Flores", "Confecciones", "Manufacturas"],
    resumen: "Informe con la demanda esperada de una partida en un mercado, con margen de error visible y supuestos documentados.",
    precio: 2600000, unidad: "por informe",
    alcance: ["1 partida arancelaria y 1 mercado destino", "Modelo estacional con validación retrospectiva", "Margen de error reportado (MAPE/WAPE)", "Revisión humana antes de la entrega"],
    entregables: ["Informe PDF de 12 a 15 páginas", "Hoja de cálculo con series y fuentes", "Sesión de 45 minutos para resolver dudas"],
    plazo: "7 a 10 días hábiles", modalidad: "Entrega digital y sesión por videollamada",
    perfil: "Empresas que van a decidir volúmenes de producción o un nuevo mercado en el próximo semestre."
  },
  {
    id: "ANA-003", glyph: "⬡", nombre: "Inteligencia de Precios FOB y Márgenes", tipo: "SaaS", categoria: "Precios y márgenes",
    sectores: ["Cacao", "Frutas", "Flores"],
    resumen: "Módulo que compara tu costo FOB con el precio de mercado proyectado y muestra tres escenarios de margen.",
    precio: 1900000, unidad: "por trimestre",
    alcance: ["Seguimiento de precios FOB por partida", "Escenarios pesimista, base y optimista", "Comparación contra precios de referencia internacionales"],
    entregables: ["Tablero de precios y márgenes", "Resumen trimestral en PDF", "Plantilla para cargar tus costos"],
    plazo: "Activación en 2 días hábiles (simulado)", modalidad: "Módulo web, acceso remoto",
    perfil: "Productores y comercializadores de cacao, frutas y flores que negocian precio con compradores."
  },
  {
    id: "ANA-004", glyph: "✦", nombre: "Diagnóstico de Mercados Destino", tipo: "Servicio", categoria: "Mercados",
    sectores: ["Cacao", "Frutas", "Confecciones", "Manufacturas"],
    resumen: "Comparación de 3 mercados candidatos: demanda, competidores, aranceles y requisitos de acceso.",
    precio: 3100000, unidad: "por diagnóstico",
    alcance: ["3 mercados destino comparados", "Aranceles y requisitos de acceso consultados con fecha", "Participación de competidores por país", "Ruta de entrada sugerida"],
    entregables: ["Informe ejecutivo de 20 páginas", "Matriz de decisión", "Taller de presentación de resultados"],
    plazo: "15 días hábiles", modalidad: "Entrega digital y taller remoto",
    perfil: "Empresas con producto listo que evalúan a qué país exportar primero."
  },
  {
    id: "ANA-005", glyph: "❖", nombre: "Acompañamiento Experto y Validación", tipo: "Servicio", categoria: "Acompañamiento",
    sectores: ["Cacao", "Frutas", "Flores", "Confecciones", "Manufacturas"],
    resumen: "Un analista de ANACO revisa tus cifras, valida las proyecciones y te ayuda a interpretarlas antes de decidir.",
    precio: 1400000, unidad: "por mes",
    alcance: ["4 horas mensuales con analista de comercio exterior", "Revisión de supuestos y fuentes", "Lectura conjunta de resultados y márgenes de error"],
    entregables: ["Acta de cada sesión", "Lista de decisiones y riesgos", "Soporte funcional por correo en horario hábil"],
    plazo: "Inicio en la semana siguiente a la contratación", modalidad: "Videollamada y correo, operación remota",
    perfil: "Equipos que ya usan datos pero quieren validar sus conclusiones con una persona experta."
  }
];
ANACO.getProducto = function (id) {
  return ANACO.PRODUCTOS.find(function (p) { return p.id === id; }) || null;
};
ANACO.toItem = function (p, qty, extra) {
  return Object.assign({
    item_id: p.id, item_name: p.nombre, item_brand: "ANACO",
    item_category: p.tipo, item_category2: p.categoria, price: p.precio, quantity: qty || 1
  }, extra || {});
};

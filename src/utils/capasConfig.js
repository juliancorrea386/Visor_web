export const capasConfig = [

  // ─── 1. POLÍGONOS BASE (más abajo en el stack) ───────────────────────────────
  {
    id: 'limitepredio',
    nombre: 'Límites del Predio',
    url: '/capas/limites.geojson',
    color: '#ff6b35',
    activaPorDefecto: true,
    tipo: 'poligono',
    estilo: {
      fillColor: '#ff6b35',
      fillOpacity: 0.1,
      color: '#ff6b35',
      weight: 4,
      opacity: 0.9,
      dashArray: '10, 5',
      className: 'limite-predio'
    }
  },
  {
    id: 'hmp_conservacion',
    nombre: 'Zona de Conservación',
    url: '/capas/hmp_conservacion.geojson',
    color: '#219652',
    activaPorDefecto: false,
    tipo: 'poligono',
    estilo: {
      fillColor: '#27ae60',
      fillOpacity: 0.2,
      color: '#219652',
      weight: 2,
      opacity: 0.8,
      dashArray: '5, 5',
      className: 'hmp-conservacion'
    }
  },
  {
    id: 'hmp_produccion',
    nombre: 'Zona de Producción',
    url: '/capas/hmp_produccion.geojson',
    color: '#e67e22',
    activaPorDefecto: false,
    tipo: 'poligono',
    estilo: {
      fillColor: '#e67e22',
      fillOpacity: 0.25,
      color: '#d35400',
      weight: 2,
      opacity: 0.8,
      dashArray: null,
      className: 'hmp-produccion'
    }
  },
  {
    id: 'siembras',
    nombre: 'Zonas de Siembra',
    url: '/capas/siembras.geojson',
    color: '#2ecc71',
    activaPorDefecto: false,
    tipo: 'poligono',
    estilo: {
      fillColor: '#2ecc71',
      fillOpacity: 0.3,
      color: '#27ae60',
      weight: 2,
      opacity: 0.7,
      dashArray: null,
      className: 'siembra'
    }
  },
  {
    id: 'zonas',
    nombre: 'Represas y Lagunas',
    url: '/capas/zonas.geojson',
    color: '#3498db',
    activaPorDefecto: false,
    tipo: 'poligono',
    estilo: {
      fillColor: '#3498db',
      fillOpacity: 0.2,
      color: '#2980b9',
      weight: 3,
      opacity: 0.8,
      dashArray: null,
      className: 'zona-localizada'
    }
  },
  {
    id: 'vivero',
    nombre: 'Vivero',
    url: '/capas/vivero.geojson',
    color: '#2ecc71',
    activaPorDefecto: false,
    tipo: 'poligono',
    estilo: {
      fillColor: '#27ae60',
      fillOpacity: 0.4,
      color: '#2ecc71',
      weight: 2,
      opacity: 0.8,
      dashArray: null,
      className: 'vivero'
    }
  },

  // ─── 2. LÍNEAS (encima de los polígonos) ─────────────────────────────────────
  {
    id: 'drenajes',
    nombre: 'Ríos y Quebradas',
    url: '/capas/drenajes.geojson',
    color: '#1abc9c',
    activaPorDefecto: false,
    tipo: 'linea',
    estilo: {
      color: '#16a085',
      weight: 4,
      opacity: 0.7,
      dashArray: null,
      className: 'rio'
    }
  },
  {
    id: 'vias',
    nombre: 'Vias',
    url: '/capas/vias.geojson',
    color: '#a2a3a2',
    activaPorDefecto: false,
    tipo: 'linea',
    estilo: {
      color: '#a2a3a2',
      weight: 3,
      opacity: 0.7,
      dashArray: '8, 4',
      className: 'cerramiento'
    }
  },
  {
    id: 'cerramientos',
    nombre: 'Cerramientos',
    url: '/capas/cerramientos.geojson',
    color: '#7f8c8d',
    activaPorDefecto: false,
    tipo: 'linea',
    estilo: {
      color: '#95a5a6',
      weight: 2,
      opacity: 0.7,
      dashArray: '8, 4',
      className: 'cerramiento'
    }
  },
  {
    id: 'cerco',
    nombre: 'Cerco',
    url: '/capas/cerco.geojson',
    color: '#eef205',
    activaPorDefecto: false,
    tipo: 'linea',
    estilo: {
      color: '#eef205',
      weight: 2,
      opacity: 0.7,
      dashArray: '8, 4',
      className: 'cerramiento'
    }
  },
  {
    id: 'senderon_ecologico',
    nombre: 'Sendero Ecológico',
    url: '/capas/senderon_ecologico.geojson',
    color: '#63d651',
    activaPorDefecto: false,
    tipo: 'linea',
    estilo: {
      color: '#63d651',
      weight: 5,
      opacity: 0.8,
      dashArray: '15, 10',
      className: 'ruta-turistica'
    }
  },
  {
    id: 'rutaturistica',
    nombre: 'Ruta Turística',
    url: '/capas/rutaturistica.geojson',
    color: '#e74c3c',
    activaPorDefecto: true,
    tipo: 'linea',
    estilo: {
      color: '#c0392b',
      weight: 5,
      opacity: 0.8,
      dashArray: '15, 10',
      className: 'ruta-turistica'
    }
  },

  // ─── 3. PUNTOS (siempre encima de todo) ──────────────────────────────────────
  {
    id: 'puntosCoombuvipaz',
    nombre: 'Puntos Coombuvipaz',
    url: '/capas/puntosCoombuvipaz.geojson',
    color: '#FF2B00',
    activaPorDefecto: true,
    tipo: 'punto',
  },
  {
    id: 'murales',
    nombre: 'Murales',
    url: '/capas/murales.geojson',
    color: '#f59e0b',
    activaPorDefecto: true,
    tipo: 'punto',
  },

];
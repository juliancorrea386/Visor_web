import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  Marker
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";


if (typeof window !== "undefined") {
  window.L = L;
}
import "../utils/leaflet-cluster-init";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";
import { MAP_CENTER, MAP_ZOOM } from "../utils/constants";
import { capasConfig } from "../utils/capasConfig";
import SidePanel from "./SidePanel";
import "../styles/map.css";
import "../styles/leaflet-overrides.css";
import { useMap } from "react-leaflet";

/* Fix default icon urls */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// ✅ Botón Volver al Inicio
// Solución con clases CSS

function BotonVolverInicio() {
  const map = useMap();

  const volverInicio = () => {
    if (!map) return;
    map.setView(MAP_CENTER, MAP_ZOOM, {
      animate: true,
      duration: 1
    });
  };

  return (
    <button
      onClick={volverInicio}
      className="map-control-button"
      style={{
        position: "absolute",
        bottom: "20px",
        right: "16px",
        zIndex: 2000
      }}
      title="Volver a la vista inicial"
    >
      <span className="button-icon">🏠</span>
      <span className="button-text">Inicio</span>
    </button>
  );
}

function BotonMiUbicacion({ onUbicacionEncontrada }) {
  const map = useMap();

  const localizar = () => {
    if (!map) return;
    map.locate({ setView: true, maxZoom: 17 });

    map.once("locationfound", (e) => {
      L.marker(e.latlng)
        .addTo(map)
        .bindPopup("<b>Estás aquí</b>")
        .openPopup();

      if (onUbicacionEncontrada) {
        onUbicacionEncontrada(e.latlng);
      }
    });

    map.once("locationerror", () => {
      alert("No se pudo obtener tu ubicación. Activa GPS y permisos.");
    });
  };

  return (
    <button
      onClick={localizar}
      className="map-control-button"
      style={{
        position: "absolute",
        bottom: "80px",
        right: "16px",
        zIndex: 2000
      }}
      title="Mi Ubicación"
    >
      <span className="button-icon">📍</span>
      <span className="button-text">Mi Ubicación</span>
    </button>
  );
}
function BotonesZoom() {
  const map = useMap();

  return (
    <div
      style={{
        position: "absolute",
        bottom: "160px",
        right: "16px",
        zIndex: 2000,
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      <button
        className="map-control-button zoom-btn"
        onClick={() => map.zoomIn()}
        title="Acercar"
        aria-label="Acercar"
      >
        +
      </button>
      <button
        className="map-control-button zoom-btn"
        onClick={() => map.zoomOut()}
        title="Alejar"
        aria-label="Alejar"
      >
        −
      </button>
    </div>
  );
}

// ✅ Controlador de Rutas
function ControladorRutas({ rutaActiva, onRutaCerrada }) {
  const map = useMap();
  const routingControlRef = useRef(null);

  useEffect(() => {
    if (!map || !rutaActiva) {
      // Limpiar ruta si existe
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
      return;
    }

    // ✅ Crear nueva ruta con traducciones al español
    const control = L.Routing.control({
      waypoints: [
        L.latLng(rutaActiva.origen.lat, rutaActiva.origen.lng),
        L.latLng(rutaActiva.destino.lat, rutaActiva.destino.lng)
      ],
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile: rutaActiva.modo || 'foot', // foot, car, bike
        language: 'es'
      }),
      lineOptions: {
        styles: [{ color: '#2563eb', weight: 5, opacity: 0.7 }]
      },
      show: true,
      addWaypoints: false,
      routeWhileDragging: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      formatter: new L.Routing.Formatter({
        language: 'es',
        units: 'metric',
        unitNames: {
          meters: 'm',
          kilometers: 'km',
          yards: 'yd',
          miles: 'mi',
          hours: 'h',
          minutes: 'min',
          seconds: 's'
        },
        roundingSensitivity: 1
      }),
      collapsible: true,
      collapseBtnClass: 'leaflet-routing-collapse-btn',
      collapseBtn: function (itinerary) {
        const btn = L.DomUtil.create('span', itinerary.options.collapseBtnClass);
        L.DomEvent.on(btn, 'click', itinerary._toggle, itinerary);
        btn.innerHTML = '▼';
        return btn;
      },
      summaryTemplate: '<h3>Resumen de la ruta:</h3><p>{name}</p><p>Distancia: {distance}, Tiempo: {time}</p>',
      createMarker: function (i, waypoint, n) {
        const marker = L.marker(waypoint.latLng, {
          draggable: false,
          icon: i === 0
            ? L.divIcon({
              html: '<div style="background:#22c55e;width:30px;height:30px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:16px;">📍</div>',
              className: '',
              iconSize: [30, 30]
            })
            : L.divIcon({
              html: '<div style="background:#ef4444;width:30px;height:30px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:16px;">🎯</div>',
              className: '',
              iconSize: [30, 30]
            })
        });
        return marker;
      }
    }).addTo(map);

    // ✅ Eventos de ruta con mensajes en español
    control.on('routesfound', function (e) {
      const routes = e.routes;
      const summary = routes[0].summary;
      const distanciaKm = (summary.totalDistance / 1000).toFixed(2);
      const tiempoMin = Math.round(summary.totalTime / 60);

      setTimeout(() => {
        const summaryElement = document.querySelector('.leaflet-routing-container h3');
        if (summaryElement) {
          summaryElement.textContent = `📍 Ruta calculada (${distanciaKm} km, ${tiempoMin} min)`;
        }
      }, 100);
    });

    control.on('routingerror', function (e) {
      console.error('❌ Error al calcular ruta:', e);
      alert('⚠️ No se pudo calcular la ruta.\n\nPosibles causas:\n• La zona no está bien mapeada en OpenStreetMap\n• No hay caminos disponibles\n• El destino está muy lejos');
      if (onRutaCerrada) onRutaCerrada();
    });

    routingControlRef.current = control;

    return () => {
      if (routingControlRef.current && map) {
        map.removeControl(routingControlRef.current);
      }
    };
  }, [map, rutaActiva, onRutaCerrada]);

  return null;
}

// Componente de clustering para puntosCoombuvipaz
function ClusterCoombuvipaz({ puntos, capaConfig, ubicacionUsuario, crearIconoPersonalizado, crearPopupMural }) {
  const map = useMap();
  const clusterRef = useRef(null);

  useEffect(() => {
    if (!map || !puntos || puntos.length === 0) return;

    // Crear el cluster group
    const clusterGroup = L.markerClusterGroup({
      disableClusteringAtZoom: 18,
      maxClusterRadius: 60,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      iconCreateFunction: function (cluster) {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: `<div style="
            background: ${capaConfig.color};
            color: white;
            border-radius: 50%;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 14px;
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          ">${count}</div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
      },
    });

    puntos.forEach((punto) => {
      if (!punto) return;
      const pos = punto.position;
      if (!pos) return;

      const marker = L.marker(pos, {
        icon: crearIconoPersonalizado(punto, capaConfig),
      });

      // Reutilizar la misma lógica de popup que usaba PopupController
      const esMural = capaConfig.id === 'murales' ||
        capaConfig.nombre?.toLowerCase().includes('mural') ||
        punto.properties?.Nom_obra ||
        punto.properties?.img1;

      let contenido;
      if (esMural) {
        contenido = crearPopupMural(punto, capaConfig);
      } else {
        const props = punto.properties || {};
        contenido = `<div style="padding: 8px; max-width: 250px;">`;
        contenido += `<h4 style="margin: 0 0 8px 0; color: ${capaConfig.color}; border-bottom: 2px solid ${capaConfig.color}; padding-bottom: 4px;">${props.Nombre || capaConfig.nombre}</h4>`;

        Object.entries(props).forEach(([key, value]) => {
          if (value && key !== 'iconUrl' && key !== 'Nombre') {
            contenido += `<p style="margin: 4px 0; font-size: 13px;"><strong>${key}:</strong> ${value}</p>`;
          }
        });

        if (ubicacionUsuario) {
          contenido += `
            <button 
              onclick="window.crearRutaHacia(${pos[0]}, ${pos[1]})"
              style="width:100%;margin-top:8px;padding:6px;background:#2563eb;color:white;border:none;border-radius:4px;cursor:pointer;font-size:13px;"
            >🧭 Cómo llegar aquí</button>
          `;
        }

        contenido += `</div>`;
      }

      marker.bindPopup(contenido, {
        maxWidth: esMural ? 350 : 250,
        className: esMural ? 'popup-mural-container' : ''
      });
      clusterGroup.addLayer(marker);
    });

    map.addLayer(clusterGroup);
    clusterRef.current = clusterGroup;

    return () => {
      if (clusterRef.current && map) {
        map.removeLayer(clusterRef.current);
      }
    };
  }, [map, puntos, capaConfig, ubicacionUsuario]);

  return null;
}

export default function MapView() {
  const [capasCargadas, setCapasCargadas] = useState({});
  const [puntosCargados, setPuntosCargados] = useState({});
  const [capasActivas, setCapasActivas] = useState({});
  const [cargando, setCargando] = useState(true);
  const [mapaBase, setMapaBase] = useState("mapa");
  const [terminoBusqueda, setTerminoBusqueda] = useState("");
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [filtroCapa, setFiltroCapa] = useState("todas");
  const [buscando, setBuscando] = useState(false);
  const [resultadoSeleccionado, setResultadoSeleccionado] = useState(null);

  // ✅ Estados para rutas
  const [ubicacionUsuario, setUbicacionUsuario] = useState(null);
  const [rutaActiva, setRutaActiva] = useState(null);
  const [modoTransporte, setModoTransporte] = useState('foot');

  const mapRef = useRef(null);

  useEffect(() => {
    const iniciales = capasConfig.reduce((acc, capa) => {
      acc[capa.id] = !!capa.activaPorDefecto;
      return acc;
    }, {});
    setCapasActivas(iniciales);
  }, []);

  useEffect(() => {
    const cargarCapas = async () => {
      try {
        const nuevasCapas = {};
        const puntosPorCapa = {};

        for (const capa of capasConfig) {
          try {
            const res = await fetch(capa.url);
            if (!res.ok) throw new Error("Error fetch " + capa.url);
            const data = await res.json();
            nuevasCapas[capa.id] = { ...capa, data };

            if (capa.tipo === "punto") {
              puntosPorCapa[capa.id] = extraerPuntosDeGeoJSON(data, capa);
            }
          } catch (err) {
            console.error(`Error cargando ${capa.nombre}:`, err);
            nuevasCapas[capa.id] = { ...capa, data: null };
            puntosPorCapa[capa.id] = [];
          }
        }

        setCapasCargadas(nuevasCapas);
        setPuntosCargados(puntosPorCapa);
        setCargando(false);
      } catch (err) {
        console.error("Error general cargando capas:", err);
        setCargando(false);
      }
    };

    cargarCapas();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      buscar();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [terminoBusqueda, filtroCapa, capasCargadas]);

  // ✅ Función global para cambiar imágenes en el carrusel (CORREGIDA)
  useEffect(() => {
    if (!window.muralImageIndex) {
      window.muralImageIndex = {};
    }

    window.cambiarImagenMural = (idUnico, imagenes, direccion) => {

      if (!window.muralImageIndex[idUnico]) {
        window.muralImageIndex[idUnico] = 0;
      }

      window.muralImageIndex[idUnico] += direccion;

      // Circular: si llegamos al final, volvemos al inicio
      if (window.muralImageIndex[idUnico] < 0) {
        window.muralImageIndex[idUnico] = imagenes.length - 1;
      } else if (window.muralImageIndex[idUnico] >= imagenes.length) {
        window.muralImageIndex[idUnico] = 0;
      }

      const nuevoIndice = window.muralImageIndex[idUnico];

      const imgElement = document.getElementById(`${idUnico}-img`);
      const counterElement = document.getElementById(`${idUnico}-counter`);

      if (imgElement) {
        imgElement.style.opacity = '0';
        setTimeout(() => {
          imgElement.src = imagenes[nuevoIndice];
          imgElement.style.opacity = '1';
        }, 150);
      } else {
        console.warn('⚠️ No se encontró elemento de imagen:', `${idUnico}-img`);
      }

      if (counterElement) {
        counterElement.textContent = nuevoIndice + 1;
      } else {
        console.warn('⚠️ No se encontró contador:', `${idUnico}-counter`);
      }
    };

    return () => {
      delete window.cambiarImagenMural;
      delete window.muralImageIndex;
    };
  }, []);

  function PopupController({ punto, capaConfig }) {
    const map = useMap();

    useEffect(() => {
      if (!map) return;

      const marker = L.marker(punto.position, {
        icon: crearIconoPersonalizado(punto, capaConfig)
      }).addTo(map);

      // ✅ Detectar si es un MURAL para usar popup especial
      const esMural = capaConfig.id === 'murales' ||
        capaConfig.nombre?.toLowerCase().includes('mural') ||
        punto.properties?.Nom_obra ||
        punto.properties?.img1;

      let contenido;
      if (esMural) {
        contenido = crearPopupMural(punto, capaConfig);
      } else {
        // Popup normal para otros puntos
        const props = punto.properties || {};
        contenido = `<div style="padding: 8px; max-width: 250px;">`;
        contenido += `<h4 style="margin: 0 0 8px 0; color: ${capaConfig.color}; border-bottom: 2px solid ${capaConfig.color}; padding-bottom: 4px;">${capaConfig.nombre}</h4>`;

        Object.entries(props).forEach(([key, value]) => {
          if (value && key !== 'iconUrl') {
            contenido += `<p style="margin: 4px 0; font-size: 13px;"><strong>${key}:</strong> ${value}</p>`;
          }
        });

        if (ubicacionUsuario) {
          contenido += `
            <button 
              onclick="window.crearRutaHacia(${punto.position[0]}, ${punto.position[1]})"
              style="
                width: 100%;
                margin-top: 8px;
                padding: 6px;
                background: #2563eb;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 13px;
              "
            >
              🧭 Cómo llegar aquí
            </button>
          `;
        }

        contenido += `</div>`;
      }

      marker.bindPopup(contenido, {
        maxWidth: esMural ? 350 : 250,
        className: esMural ? 'popup-mural-container' : ''
      });

      return () => map.removeLayer(marker);
    }, [map, punto, capaConfig, ubicacionUsuario]);

    return null;
  }

  const extraerPuntosDeGeoJSON = (geojson, capaConfig) => {
    const puntos = [];
    if (!geojson || !Array.isArray(geojson.features)) return puntos;

    geojson.features.forEach((feature, idx) => {
      if (feature.geometry && feature.geometry.type === "Point") {
        const lon = feature.geometry.coordinates[0];
        const lat = feature.geometry.coordinates[1];
        puntos.push({
          position: [lat, lon],
          properties: feature.properties || {},
          feature,
          capaId: capaConfig.id,
          capaNombre: capaConfig.nombre,
          featureIndex: idx,
        });
      }
    });

    return puntos;
  };

  const toggleCapa = (capaId) => {
    setCapasActivas((prev) => ({ ...prev, [capaId]: !prev[capaId] }));
  };

  const getLayerStyle = (capaConfig) => {
    if (capaConfig.estilo && capaConfig.tipo !== "punto") return capaConfig.estilo;
    return {
      fillColor: capaConfig.color,
      color: capaConfig.color,
      weight: capaConfig.tipo === "linea" ? 3 : 2,
      opacity: 0.8,
      fillOpacity: capaConfig.tipo === "poligono" ? 0.3 : 0,
    };
  };

  const crearIconoPersonalizado = (feature, capaConfig) => {
    const iconUrl = feature.properties?.iconUrl;

    if (iconUrl) {
      return L.divIcon({
        html: `
        <div style="
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 3px solid ${capaConfig.color};
          box-shadow: 0 3px 10px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.2);
          overflow: hidden;
          background: #f0f0f0;
          position: relative;
        ">
          <img 
            src="${iconUrl}" 
            style="
              width: 100%;
              height: 100%;
              object-fit: cover;
              object-position: center;
              display: block;
              image-rendering: -webkit-optimize-contrast;
            "
            onerror="
              this.style.display='none';
              this.parentElement.style.background='${capaConfig.color}';
              this.parentElement.innerHTML='<span style=&quot;font-size:18px;display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:white;&quot;>📍</span>';
            "
          />
        </div>
        <div style="
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 8px solid ${capaConfig.color};
          margin: 0 auto;
          filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2));
        "></div>
      `,
        iconSize: [40, 48],
        iconAnchor: [20, 48],
        popupAnchor: [0, -52],
        className: ""
      });
    }

    // Punto genérico sin imagen
    return L.divIcon({
      html: `
      <div style="
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: ${capaConfig.color};
        border: 2.5px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      "></div>
    `,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      className: ""
    });
  };

  // ✅ Crear popup especial para MURALES con galería (CORREGIDO)
  const crearPopupMural = (punto, capaConfig) => {
    const props = punto.properties || {};
    const nombre = props.Nom_obra || props.Nombre || "Mural sin nombre";
    const autor = props.Autor || "Autor desconocido";
    const descripcion = props.Descrip || props.Descripcion || "";

    // Obtener imágenes
    const imagenes = [];
    if (props.img1) imagenes.push(props.img1);
    if (props.img2) imagenes.push(props.img2);
    if (props.img3) imagenes.push(props.img3);
    if (props.Foto1) imagenes.push(props.Foto1);
    if (props.Foto2) imagenes.push(props.Foto2);

    const idUnico = `mural-${punto.capaId}-${punto.featureIndex}`;

    let contenido = `
      <div class="popup-mural" style="padding: 0; width: 320px; max-width: 90vw;">
        <!-- Header con color de la capa -->
        <div style="
          background: linear-gradient(135deg, ${capaConfig.color} 0%, ${capaConfig.color}dd 100%);
          padding: 12px 16px;
          color: white;
          border-radius: 8px 8px 0 0;
        ">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <span style="font-size: 24px;">🎨</span>
            <h3 style="margin: 0; font-size: 16px; font-weight: 600;">${nombre}</h3>
          </div>
          <div style="font-size: 13px; opacity: 0.95;">
            <span style="margin-right: 8px;">👨‍🎨 ${autor}</span>
          </div>
        </div>
    `;

    // Galería de imágenes (CORREGIDA)
    if (imagenes.length > 0) {
      contenido += `
        <div style="position: relative; background: #000;">
          <img 
            id="${idUnico}-img" 
            src="${imagenes[0]}" 
            style="
              width: 100%; 
              height: 240px; 
              object-fit: cover;
              display: block;
              transition: opacity 0.3s ease;
            "
            alt="${nombre}"
            onerror="this.src='https://via.placeholder.com/320x240?text=Imagen+no+disponible'"
          />
          ${imagenes.length > 1 ? `
            <div style="
              position: absolute;
              bottom: 8px;
              right: 8px;
              background: rgba(0,0,0,0.7);
              color: white;
              padding: 4px 10px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 500;
              pointer-events: none;
            ">
              <span id="${idUnico}-counter">1</span>/${imagenes.length}
            </div>
            <button 
              type="button"
              onclick="event.stopPropagation(); window.cambiarImagenMural('${idUnico}', ${JSON.stringify(imagenes).replace(/"/g, '&quot;')}, -1); return false;"
              style="
                position: absolute;
                left: 8px;
                top: 50%;
                transform: translateY(-50%);
                background: rgba(255,255,255,0.95);
                border: none;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 20px;
                line-height: 36px;
                text-align: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                transition: background 0.2s;
              "
              onmouseover="this.style.background='rgba(255,255,255,1)'"
              onmouseout="this.style.background='rgba(255,255,255,0.95)'"
            >‹</button>
            <button 
              type="button"
              onclick="event.stopPropagation(); window.cambiarImagenMural('${idUnico}', ${JSON.stringify(imagenes).replace(/"/g, '&quot;')}, 1); return false;"
              style="
                position: absolute;
                right: 8px;
                top: 50%;
                transform: translateY(-50%);
                background: rgba(255,255,255,0.95);
                border: none;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 20px;
                line-height: 36px;
                text-align: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                transition: background 0.2s;
              "
              onmouseover="this.style.background='rgba(255,255,255,1)'"
              onmouseout="this.style.background='rgba(255,255,255,0.95)'"
            >›</button>
          ` : ''}
        </div>
      `;
    }

    // Descripción
    contenido += `
      <div style="padding: 12px 16px;">
        <div style="
          max-height: 180px;
          overflow-y: auto;
          font-size: 13px;
          line-height: 1.6;
          color: #374151;
          margin-bottom: 12px;
          padding-right: 4px;
        ">
          ${descripcion.substring(0, 400)}${descripcion.length > 400 ? '...' : ''}
        </div>
    `;

    // Botones de acción
    if (ubicacionUsuario) {
      contenido += `
        <button 
          onclick="window.crearRutaHacia(${punto.position[0]}, ${punto.position[1]})"
          style="
            width: 100%;
            padding: 10px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 8px;
          "
        >
          🧭 Cómo llegar a este mural
        </button>
      `;
    }

    contenido += `
        <button 
          onclick="window.verDetalleCompletoDonMural_${punto.featureIndex}()"
          style="
            width: 100%;
            padding: 8px;
            background: #f3f4f6;
            color: #374151;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            cursor: pointer;
            font-size: 13px;
          "
        >
          📖 Leer descripción completa
        </button>
      </div>
    </div>
    `;

    // Guardar función para ver detalle completo
    setTimeout(() => {
      window[`verDetalleCompletoDonMural_${punto.featureIndex}`] = () => {
        alert(`${nombre}\n\nPor: ${autor}\n\n${descripcion}`);
      };
    }, 100);

    return contenido;
  };

  const onEachFeature = (feature, layer, capaConfig) => {
    if (!feature.properties) return;

    const props = feature.properties;
    let contenido = `<div style="padding: 8px; max-width: 250px;">`;
    contenido += `<h4 style="margin: 0 0 8px 0; color: ${capaConfig.color}; border-bottom: 2px solid ${capaConfig.color}; padding-bottom: 4px;">${capaConfig.nombre}</h4>`;

    Object.entries(props).forEach(([key, value]) => {
      if (value && key !== 'iconUrl' && key !== 'img1' && key !== 'img2' && key !== 'img3' && key !== 'Foto1' && key !== 'Foto2' && key !== 'Foto3') {
        contenido += `<p style="margin: 4px 0; font-size: 13px;"><strong>${key}:</strong> ${value}</p>`;
      }
    });

    // ✅ Botón "Cómo llegar" para polígonos/líneas también
    if (ubicacionUsuario && feature.geometry) {
      let destLat, destLng;

      if (feature.geometry.type === 'Point') {
        destLat = feature.geometry.coordinates[1];
        destLng = feature.geometry.coordinates[0];
      } else {
        const bounds = layer.getBounds();
        const center = bounds.getCenter();
        destLat = center.lat;
        destLng = center.lng;
      }

      contenido += `
        <button 
          onclick="window.crearRutaHacia(${destLat}, ${destLng})"
          style="
            width: 100%;
            margin-top: 8px;
            padding: 6px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
          "
        >
          🧭 Cómo llegar aquí
        </button>
      `;
    }

    contenido += `</div>`;

    layer.bindPopup(contenido);
  };

  const buscar = () => {
    if (!terminoBusqueda.trim()) {
      setResultadosBusqueda([]);
      setBuscando(false);
      return;
    }

    setBuscando(true);

    const term = terminoBusqueda.toLowerCase();
    const resultados = [];

    Object.values(capasCargadas).forEach((capa) => {
      if (!capa?.data?.features) return;

      if (filtroCapa !== "todas" && capa.id !== filtroCapa) return;

      capa.data.features.forEach((feature, index) => {
        const propiedades = feature.properties || {};
        const valores = Object.values(propiedades);

        const coincide = valores.some((v) =>
          (v || "").toString().toLowerCase().includes(term)
        );

        if (coincide) {
          resultados.push({
            capaId: capa.id,
            capaNombre: capa.nombre,
            feature,
            propiedades,
            featureIndex: index,
          });
        }
      });
    });

    setResultadosBusqueda(resultados);
    setBuscando(false);
  };

  const navegarAResultado = (resultado) => {
    setResultadoSeleccionado(resultado);

    setTimeout(() => {
      const map = mapRef.current;
      if (!map || !resultado?.feature?.geometry) {
        console.log("Mapa o geometría no disponible");
        return;
      }

      const geom = resultado.feature.geometry;

      if (geom.type === "Point") {
        const [lon, lat] = geom.coordinates;
        map.setView([lat, lon], 18);
      }
      else {
        const layer = L.geoJSON(resultado.feature);
        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [50, 50],
            maxZoom: 16
          });
        }
      }
    }, 100);
  };

  const limpiarBusqueda = () => {
    setTerminoBusqueda("");
    setResultadosBusqueda([]);
    setResultadoSeleccionado(null);
  };

  // ✅ Función para crear ruta (accesible desde popups)
  const crearRuta = (destinoLat, destinoLng) => {
    if (!ubicacionUsuario) {
      alert("Primero activa tu ubicación con el botón 📍 Mi Ubicación");
      return;
    }

    setRutaActiva({
      origen: ubicacionUsuario,
      destino: { lat: destinoLat, lng: destinoLng },
      modo: modoTransporte
    });
  };

  // Exponer función globalmente para los botones de popup
  useEffect(() => {
    window.crearRutaHacia = crearRuta;
    return () => delete window.crearRutaHacia;
  }, [ubicacionUsuario, modoTransporte]);

  const cerrarRuta = () => {
    setRutaActiva(null);
  };

  // Render
  return (
    <div className="map-container">
      <SidePanel
        capasConfig={capasConfig}
        capasCargadas={capasCargadas}
        onToggleCapa={toggleCapa}
        capasActivas={capasActivas}
        terminoBusqueda={terminoBusqueda}
        setTerminoBusqueda={setTerminoBusqueda}
        resultadosBusqueda={resultadosBusqueda}
        resultadoSeleccionado={resultadoSeleccionado}
        navegarAResultado={navegarAResultado}
        limpiarBusqueda={limpiarBusqueda}
        filtroCapa={filtroCapa}
        setFiltroCapa={setFiltroCapa}
        buscando={buscando}
        ubicacionUsuario={ubicacionUsuario}
        rutaActiva={rutaActiva}
        modoTransporte={modoTransporte}
        setModoTransporte={setModoTransporte}
        cerrarRuta={cerrarRuta}
      />

      <div className="map-base-control">
        <button className={`base-btn ${mapaBase === "mapa" ? "active" : ""}`} onClick={() => setMapaBase("mapa")}>Mapa</button>
        <button className={`base-btn ${mapaBase === "satelite" ? "active" : ""}`} onClick={() => setMapaBase("satelite")}>Satélite</button>
      </div>

      {/* ✅ Panel de control de ruta */}
      {rutaActiva && (
        <div style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          zIndex: 2000,
          background: "white",
          padding: "12px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          minWidth: "200px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <strong>🧭 Ruta activa</strong>
            <button
              onClick={cerrarRuta}
              style={{
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                padding: "0 4px"
              }}
            >
              ✕
            </button>
          </div>
          <p style={{ margin: "4px 0", fontSize: "13px" }}>
            Modo: {modoTransporte === 'foot' ? '🚶 A pie' : modoTransporte === 'car' ? '🚗 En auto' : '🚴 En bici'}
          </p>
        </div>
      )}

      <MapContainer
        center={MAP_CENTER}
        zoom={MAP_ZOOM}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        ref={mapRef}
      >
        <BotonesZoom />
        <BotonVolverInicio />
        <BotonMiUbicacion onUbicacionEncontrada={setUbicacionUsuario} />

        {/* ✅ Controlador de rutas */}
        <ControladorRutas
          rutaActiva={rutaActiva}
          onRutaCerrada={cerrarRuta}
        />

        {mapaBase === "mapa" && (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
        )}
        {mapaBase === "satelite" && (
          <TileLayer
            url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
            subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
            attribution='&copy; Google'
            maxZoom={20}
          />
        )}

        {capasConfig.map((capa) =>
          capa.tipo !== "punto" &&
          capasActivas[capa.id] &&
          capasCargadas[capa.id]?.data && (
            <GeoJSON
              key={capa.id}
              data={capasCargadas[capa.id].data}
              style={getLayerStyle(capa)}
              onEachFeature={(feature, layer) => onEachFeature(feature, layer, capa)}
            />
          )
        )}

        {capasConfig.map((capa) =>
          capa.tipo === "punto" &&
          capasActivas[capa.id] &&
          Array.isArray(puntosCargados[capa.id]) &&
          puntosCargados[capa.id].length > 0 && (
            <ClusterCoombuvipaz
              key={capa.id}
              puntos={puntosCargados[capa.id]}
              capaConfig={capa}
              ubicacionUsuario={ubicacionUsuario}
              crearIconoPersonalizado={crearIconoPersonalizado}
              crearPopupMural={crearPopupMural}
            />
          )
        )}
      </MapContainer>
      {cargando && <div className="loading-indicator"><div className="loading-spinner" />Cargando capas...</div>}
    </div>
  );
}
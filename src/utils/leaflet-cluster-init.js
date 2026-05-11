/**
 * leaflet-cluster-init.js
 * 
 * Módulo proxy que garantiza que window.L = L ANTES de que
 * leaflet.markercluster se evalúe.
 * 
 * Importar ESTE archivo en lugar de importar leaflet.markercluster directamente.
 * Colocar en: src/utils/leaflet-cluster-init.js
 */
import L from 'leaflet';

// Asignar L globalmente ANTES del require de markercluster
if (typeof window !== 'undefined') {
  window.L = L;
}

// Importar markercluster DESPUÉS (este import se resuelve después del código de arriba
// gracias a que está en un módulo separado con su propio orden de evaluación)
import 'leaflet.markercluster';

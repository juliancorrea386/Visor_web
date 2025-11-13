// SidePanel.jsx - CON SISTEMA DE RUTAS
import { useState } from "react";
import "../styles/SidePanel.css";

const SidePanel = ({ 
  capasConfig = [], 
  capasCargadas = {}, 
  onToggleCapa, 
  capasActivas = {},
  terminoBusqueda,
  setTerminoBusqueda,
  resultadosBusqueda,
  resultadoSeleccionado,
  navegarAResultado,
  limpiarBusqueda,
  filtroCapa,
  setFiltroCapa,
  buscando,
  // ✅ NUEVO: Props para rutas
  ubicacionUsuario,
  rutaActiva,
  modoTransporte,
  setModoTransporte,
  cerrarRuta
}) => {
  const [activeTab, setActiveTab] = useState("capas");
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  return (
    <>
      <button
        className={`panel-toggle ${isPanelOpen ? "open" : ""}`}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        style={{ left: isPanelOpen ? "350px" : "0" }}
      >
        {isPanelOpen ? "◀" : "▶"}
      </button>

      <div className={`side-panel ${isPanelOpen ? "open" : "closed"}`}>
        <div className="panel-header">
          <h2>ETCR Agua Bonita</h2>
          <p>Herramientas de Mapeo</p>
        </div>

        <div className="panel-tabs">
          <button
            className={`tab-btn ${activeTab === "capas" ? "active" : ""}`}
            onClick={() => setActiveTab("capas")}
          >
            🗂️ Capas
          </button>
          <button
            className={`tab-btn ${activeTab === "busqueda" ? "active" : ""}`}
            onClick={() => setActiveTab("busqueda")}
          >
            🔍 Búsqueda
          </button>
          <button
            className={`tab-btn ${activeTab === "rutas" ? "active" : ""}`}
            onClick={() => setActiveTab("rutas")}
          >
            🧭 Rutas
          </button>
        </div>

        <div className="panel-content">
          {/* TAB 1: Gestión de Capas */}
          {activeTab === "capas" && (
            <div className="tab-content">
              <div className="section">
                <h3>🛆 Control de Capas</h3>
                <div className="layers-list">
                  {capasConfig && capasConfig.length > 0 ? (
                    capasConfig.map((capa) => (
                      <div key={capa.id} className="layer-item">
                        <label className="layer-checkbox">
                          <input
                            type="checkbox"
                            checked={capasActivas[capa.id] || false}
                            onChange={() => onToggleCapa && onToggleCapa(capa.id)}
                          />
                          <span className="checkmark"></span>
                          <span className="layer-name">{capa.nombre}</span>
                          <span className="layer-status">
                            {capasCargadas[capa.id] ? "✅" : "⏳"}
                          </span>
                        </label>
                      </div>
                    ))
                  ) : (
                    <p>No hay capas configuradas</p>
                  )}
                </div>
              </div>

              <div className="section">
                <h3>📖 Leyenda</h3>
                <div className="legend">
                  {capasConfig && capasConfig.length > 0 ? (
                    capasConfig.map((capa) => (
                      <div key={capa.id} className="legend-item">
                        <div
                          className="legend-color"
                          style={{ background: capa.color || '#3388ff' }}
                        ></div>
                        <span>{capa.nombre}</span>
                      </div>
                    ))
                  ) : (
                    <p>No hay leyenda disponible</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Búsqueda */}
          {activeTab === "busqueda" && (
            <div className="tab-content">
              <div className="section">
                <h3>🔍 Buscar en Capas</h3>
                
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Buscar por nombre, tipo, atributo..."
                    value={terminoBusqueda}
                    onChange={(e) => setTerminoBusqueda(e.target.value)}
                    className="search-input"
                  />
                  {terminoBusqueda && (
                    <button 
                      className="clear-search-btn"
                      onClick={limpiarBusqueda}
                      title="Limpiar búsqueda"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="search-filters">
                  <label>Filtrar por capa:</label>
                  <select 
                    value={filtroCapa} 
                    onChange={(e) => setFiltroCapa(e.target.value)}
                    className="filter-select"
                  >
                    <option value="todas">Todas las capas</option>
                    {capasConfig.map((capa) => (
                      <option key={capa.id} value={capa.id}>
                        {capa.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {buscando && (
                  <div className="search-loading">
                    🔍 Buscando...
                  </div>
                )}

                <div className="search-results">
                  {resultadosBusqueda.length > 0 ? (
                    <div className="results-count">
                      {resultadosBusqueda.length} resultado{resultadosBusqueda.length !== 1 ? 's' : ''} encontrado{resultadosBusqueda.length !== 1 ? 's' : ''}
                    </div>
                  ) : terminoBusqueda && !buscando ? (
                    <div className="no-results">
                      No se encontraron resultados para "{terminoBusqueda}"
                    </div>
                  ) : (
                    <div className="search-instructions">
                      <p>💡 <strong>Instrucciones de búsqueda:</strong></p>
                      <ul>
                        <li>Escribe en el campo de arriba para buscar</li>
                        <li>La búsqueda es en todas las propiedades</li>
                        <li>Usa el filtro para buscar en capas específicas</li>
                        <li>Haz clic en un resultado para ir a su ubicación</li>
                      </ul>
                    </div>
                  )}

                  {resultadosBusqueda.map((resultado, index) => (
                    <div 
                      key={`${resultado.capaId}-${resultado.featureIndex}`}
                      className={`result-item ${resultadoSeleccionado === resultado ? 'selected' : ''}`}
                      onClick={() => navegarAResultado(resultado)}
                    >
                      <div className="result-header">
                        <span className="result-capa">{resultado.capaNombre}</span>
                        <span className="result-type">{resultado.feature.geometry.type}</span>
                      </div>
                      <div className="result-properties">
                        {Object.entries(resultado.propiedades)
                          .slice(0, 3)
                          .map(([key, value]) => (
                            <div key={key} className="result-prop">
                              <strong>{key}:</strong> {value || 'N/A'}
                            </div>
                          ))
                        }
                        {Object.keys(resultado.propiedades).length > 3 && (
                          <div className="result-more">
                            +{Object.keys(resultado.propiedades).length - 3} más...
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ✅ TAB 3: RUTAS - NUEVO */}
          {activeTab === "rutas" && (
            <div className="tab-content">
              <div className="section">
                <h3>🧭 Navegación y Rutas</h3>
                
                {/* Estado de ubicación */}
                <div style={{
                  padding: "12px",
                  background: ubicacionUsuario ? "#dcfce7" : "#fef3c7",
                  borderRadius: "6px",
                  marginBottom: "16px",
                  fontSize: "14px"
                }}>
                  {ubicacionUsuario ? (
                    <>
                      <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                        ✅ Ubicación activa
                      </div>
                      <div style={{ fontSize: "12px", color: "#166534" }}>
                        Lat: {ubicacionUsuario.lat.toFixed(6)}<br/>
                        Lng: {ubicacionUsuario.lng.toFixed(6)}
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                        📍 Ubicación inactiva
                      </div>
                      <div style={{ fontSize: "12px", color: "#92400e" }}>
                        Presiona el botón "📍 Mi Ubicación" en el mapa para activar tu GPS
                      </div>
                    </>
                  )}
                </div>

                {/* Selector de modo de transporte */}
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ 
                    display: "block", 
                    fontWeight: "bold", 
                    marginBottom: "8px",
                    fontSize: "14px"
                  }}>
                    Modo de transporte:
                  </label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => setModoTransporte('foot')}
                      style={{
                        flex: 1,
                        padding: "10px",
                        background: modoTransporte === 'foot' ? "#2563eb" : "#e5e7eb",
                        color: modoTransporte === 'foot' ? "white" : "#1f2937",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "500"
                      }}
                    >
                      🚶 A pie
                    </button>
                    <button
                      onClick={() => setModoTransporte('car')}
                      style={{
                        flex: 1,
                        padding: "10px",
                        background: modoTransporte === 'car' ? "#2563eb" : "#e5e7eb",
                        color: modoTransporte === 'car' ? "white" : "#1f2937",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "500"
                      }}
                    >
                      🚗 Auto
                    </button>
                    <button
                      onClick={() => setModoTransporte('bike')}
                      style={{
                        flex: 1,
                        padding: "10px",
                        background: modoTransporte === 'bike' ? "#2563eb" : "#e5e7eb",
                        color: modoTransporte === 'bike' ? "white" : "#1f2937",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "500"
                      }}
                    >
                      🚴 Bici
                    </button>
                  </div>
                </div>

                {/* Información de ruta activa */}
                {rutaActiva ? (
                  <div style={{
                    padding: "12px",
                    background: "#dbeafe",
                    borderRadius: "6px",
                    marginBottom: "16px"
                  }}>
                    <div style={{ 
                      display: "flex", 
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px"
                    }}>
                      <strong style={{ fontSize: "14px" }}>🗺️ Ruta en curso</strong>
                      <button
                        onClick={cerrarRuta}
                        style={{
                          background: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          padding: "4px 8px",
                          cursor: "pointer",
                          fontSize: "12px"
                        }}
                      >
                        Cerrar ruta
                      </button>
                    </div>
                    <div style={{ fontSize: "13px", color: "#1e40af" }}>
                      La ruta se muestra en el mapa con instrucciones detalladas.
                    </div>
                  </div>
                ) : (
                  <div style={{
                    padding: "12px",
                    background: "#f3f4f6",
                    borderRadius: "6px",
                    fontSize: "13px",
                    color: "#4b5563"
                  }}>
                    <p style={{ margin: "0 0 8px 0", fontWeight: "bold" }}>
                      📍 Cómo usar las rutas:
                    </p>
                    <ol style={{ margin: "0", paddingLeft: "20px" }}>
                      <li>Activa tu ubicación con el botón 📍</li>
                      <li>Selecciona el modo de transporte</li>
                      <li>Haz clic en cualquier punto del mapa</li>
                      <li>Presiona "🧭 Cómo llegar aquí" en el popup</li>
                      <li>La ruta se calculará automáticamente</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SidePanel;
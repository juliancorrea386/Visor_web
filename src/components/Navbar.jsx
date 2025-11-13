// Navbar.jsx (versión corregida)
import '../styles/Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        
        {/* Logo y Título */}
        <div className="navbar-brand">
          <div className="logo">
            🌿 {/* Puedes poner un icono o imagen */}
          </div>
          <div className="brand-text">
            <h1>ETCR Agua Bonita</h1>
            <span className="subtitle">Visor Geográfico Interactivo</span>
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
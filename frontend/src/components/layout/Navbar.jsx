import 'bootstrap/js/dist/collapse';
import LocationItem from './LocationItem';

function Navbar() {
  return (
    <nav className="navbar navbar-expand-md bg-white border-bottom" aria-label="Navigation principale">
      <div className="container">
        <a className="navbar-brand fw-bold text-primary" href="#">BookSwap</a>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menu"
          aria-controls="menu"
          aria-expanded="false"
          aria-label="Menu principal"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div id="menu" className="collapse navbar-collapse">
          <ul className="navbar-nav ms-md-auto align-items-md-center gap-md-3">

            <li className="nav-item">
              <a className="nav-link" href="#accueil">
                Accueil
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#catalogue">
                Catalogue
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#mes-livres">
                Mes livres
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#messages">
                Messages
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#profil">
                Profil
              </a>
            </li>

            <LocationItem />
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
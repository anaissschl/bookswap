import SearchBar from './SearchBar';
import LocationItem from './LocationItem';

function Navbar({ query, onQueryChange }) {
  return (
    <nav className="navbar navbar-expand-md bg-dark shadow-nav" data-bs-theme="dark" aria-label="Navigation principale">
      <div className="container-fluid">
        <a className="navbar-brand fw-bold" href="#">📚 BookSwap</a>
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

        <div className="collapse navbar-collapse" id="menu">
          <SearchBar query={query} onQueryChange={onQueryChange} />

          <ul className="navbar-nav ms-md-auto flex-md-wrap">
            <li className="nav-item"><a className="nav-link" href="#">Accueil</a></li>
            <li className="nav-item"><a className="nav-link" href="#">Mes livres</a></li>
            <li className="nav-item"><a className="nav-link" href="#">Messages</a></li>
            <li className="nav-item"><a className="nav-link" href="#">Profil</a></li>
            <LocationItem />
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

import { Nav } from 'react-bootstrap';
import useLocation from '../../hooks/useLocation';

function LocationItem() {
  const { label, loading } = useLocation();

  return (
    <Nav.Item>
      <span className="nav-link" aria-live="polite">
        {loading ? '📍 Localisation…' : label}
      </span>
    </Nav.Item>
  );
}

export default LocationItem;
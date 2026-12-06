import useLocation from '../../hooks/useLocation';

function LocationItem() {
  const { label, loading } = useLocation();

  return (
    <li className="nav-item">
      <span className="nav-link text-break" aria-live="polite">
        {loading ? '📍 Localisation…' : label}
      </span>
    </li>
  );
}

export default LocationItem;

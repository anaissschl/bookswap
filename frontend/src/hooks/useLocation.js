import { useState, useEffect } from 'react';

const CACHE_KEY = 'userLocation';
const MAX_AGE = 24 * 60 * 60 * 1000; // 24 heures en millisecondes

// Retourne le libellé en cache s'il a moins de 24 h, sinon null
function getCachedLocation() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (cached && Date.now() - cached.timestamp < MAX_AGE) {
      return cached.label;
    }
  } catch {
    // JSON invalide : on ignore et on refera l'appel
  }
  return null;
}

// Enregistre le libellé avec la date de l'appel
function saveLocation(label) {
  localStorage.setItem(
    CACHE_KEY,
    JSON.stringify({ label, timestamp: Date.now() })
  );
}

// Enveloppe la géolocalisation (callbacks) dans une Promise
function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

function useLocation() {
  const [label, setLabel] = useState(() => getCachedLocation() ?? '');
  const [loading, setLoading] = useState(() => getCachedLocation() === null);

  useEffect(() => {
    // Cache valide : rien à faire, aucun appel API
    if (getCachedLocation() !== null) return;

    let cancelled = false;

    async function fetchLocation() {
      try {
        const position = await getPosition();
        const { latitude, longitude } = position.coords;

        const url =
          'https://api.bigdatacloud.net/data/reverse-geocode-client' +
          `?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`;
        const response = await fetch(url);
        const data = await response.json();

        const newLabel = `📍 ${data.principalSubdivision}, ${data.countryName}`;
        saveLocation(newLabel);
        if (!cancelled) setLabel(newLabel);
      } catch (error) {
        console.error('Localisation impossible :', error);
        if (!cancelled) setLabel('📍 Position indisponible');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchLocation();

    // Nettoyage : si le composant est démonté, on ignore la réponse
    return () => {
      cancelled = true;
    };
  }, []);

  return { label, loading };
}

export default useLocation;
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';

import { readLocation, storeLocation } from '@/services/location-cache';

const cacheDuration = 24 * 60 * 60 * 1000;

export function useLocationLabel() {
  const [label, setLabel] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const pending = useRef(false);

  useEffect(() => {
    let active = true;
    async function loadCache() {
      try {
        const value = await readLocation();
        if (!value || !active) return;
        const cached = JSON.parse(value);
        const age = Date.now() - cached.timestamp;
        if (typeof cached.label === 'string' && age >= 0 && age < cacheDuration) {
          setLabel((current) => current || cached.label);
        }
      } catch {
        // Le cache est facultatif.
      }
    }
    void loadCache();
    return () => { active = false; };
  }, []);

  async function locate() {
    if (pending.current || label) return;
    pending.current = true;
    setLocating(true);
    setLocationError('');

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationError('Autorisez la localisation dans les réglages pour afficher votre région.');
        return;
      }

      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client' +
        `?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=fr`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Géocodage indisponible');
      const { principalSubdivision, countryName } = await response.json();
      const result = [...new Set([principalSubdivision, countryName])]
        .filter((value) => typeof value === 'string' && value.trim()).join(', ');
      if (!result) throw new Error('Lieu introuvable');

      setLabel(result);
      void storeLocation(JSON.stringify({ label: result, timestamp: Date.now() })).catch(() => {});
    } catch {
      setLocationError('Position indisponible. Vous pouvez continuer à utiliser le catalogue.');
    } finally {
      pending.current = false;
      setLocating(false);
    }
  }

  return { label, locating, locationError, locate };
}

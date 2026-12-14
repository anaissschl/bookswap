import { useSyncExternalStore } from 'react';

function subscribe(onResize: () => void) {
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}

function getWidth() {
  return window.innerWidth;
}

export function useScreenWidth() {
  // Le premier rendu dans le navigateur reprend la largeur utilisée pour l’export statique.
  return useSyncExternalStore(subscribe, getWidth, () => 0);
}

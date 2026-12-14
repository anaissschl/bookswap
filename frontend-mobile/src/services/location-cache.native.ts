import { File, Paths } from 'expo-file-system';

const cache = new File(Paths.document, 'bookswap-location.json');

export async function readLocation() {
  return cache.exists ? cache.text() : null;
}

export async function storeLocation(value: string) {
  if (!cache.exists) cache.create();
  cache.write(value);
}

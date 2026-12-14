const key = 'bookswap-location';

export async function readLocation() {
  return localStorage.getItem(key);
}

export async function storeLocation(value: string) {
  localStorage.setItem(key, value);
}

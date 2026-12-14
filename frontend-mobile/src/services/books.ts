import { fetch as expoFetch } from 'expo/fetch';
import { Platform } from 'react-native';

import type { Book, BookDraft, Cover } from '@/models/book';

const defaultHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim() || `http://${defaultHost}:3000`;
const booksUrl = `${apiUrl.replace(/\/+$/, '')}/api/books`;

export async function getBooks(signal: AbortSignal): Promise<Book[]> {
  const response = await fetch(booksUrl, { signal });
  if (!response.ok) throw new Error('Catalogue indisponible');
  const result = await response.json();
  if (result.status !== 'Success' || !Array.isArray(result.books)) {
    throw new Error('Catalogue invalide');
  }
  return result.books;
}

export function coverUri(cover: Cover) {
  if (Platform.OS !== 'web' || cover.uri.startsWith('data:')) return cover.uri;
  return `data:image/${cover.format === 'png' ? 'png' : 'jpeg'};base64,${cover.uri}`;
}

export async function shareBook(draft: BookDraft, cover: Cover | null): Promise<Book> {
  const data = new FormData();
  for (const [name, value] of Object.entries(draft)) data.append(name, value);

  if (cover) {
    if (Platform.OS === 'web') {
      const image = await fetch(coverUri(cover));
      data.append('cover', await image.blob(), `cover.${cover.format}`);
    } else {
      const { File } = await import('expo-file-system');
      const file = new File(cover.uri);
      if (!file.exists) throw new Error('La photo est introuvable. Reprenez-la avant de partager.');
      data.append('cover', file);
    }
  }

  const response = await expoFetch(booksUrl, { method: 'POST', body: data });
  if (response.status === 413) throw new Error('La couverture dépasse 5 Mio. Reprenez la photo ou partagez sans couverture.');

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status !== 'Success' || !result.book) {
    throw new Error('Le serveur a refusé le partage. Vérifiez le formulaire et réessayez.');
  }
  return result.book;
}

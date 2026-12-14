import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import type { Book } from '@/models/book';
import { getBooks } from '@/services/books';

function useCatalogueState() {
  const [books, setBooks] = useState<Book[]>([]);
  const [query, setQuery] = useState('');
  const [lastSharedTitle, setLastSharedTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadRef = useRef<AbortController | null>(null);

  useEffect(() => () => loadRef.current?.abort(), []);

  const refresh = useCallback(async () => {
    loadRef.current?.abort();
    const request = new AbortController();
    loadRef.current = request;
    setLoading(true);
    setError('');

    try {
      const catalogue = await getBooks(request.signal);
      if (!request.signal.aborted) setBooks(catalogue);
    } catch {
      if (!request.signal.aborted) setError('Catalogue indisponible. Vérifiez la connexion à l’API BookSwap.');
    } finally {
      if (loadRef.current === request) {
        loadRef.current = null;
        if (!request.signal.aborted) setLoading(false);
      }
    }
  }, []);

  function recordShare(book: Book) {
    loadRef.current?.abort();
    setLoading(false);
    setBooks((current) => [book, ...current.filter((entry) => entry.id !== book.id)]);
    setQuery('');
    setLastSharedTitle(book.title);
  }

  return { books, query, setQuery, lastSharedTitle, loading, error, refresh, recordShare };
}

const CatalogueContext = createContext<ReturnType<typeof useCatalogueState> | null>(null);

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const state = useCatalogueState();
  return <CatalogueContext.Provider value={state}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const state = useContext(CatalogueContext);
  if (!state) throw new Error('CatalogueProvider manquant');
  return state;
}

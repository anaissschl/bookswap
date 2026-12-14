import { useEffect, useState } from 'react';
import initialBooks from '../../shared/books.json';
import { normalizeSearchText } from './utils/text';
import Navbar from './components/layout/Navbar';
import BookGrid from './components/books/BookGrid';
import SearchBar from './components/layout/SearchBar';
import ShareModal from './components/share/ShareModal';

function App() {
  const [books, setBooks] = useState(initialBooks);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const request = new AbortController();

    async function loadBooks() {
      try {
        const response = await fetch('/api/books', { signal: request.signal });
        if (!response.ok) throw new Error('Catalogue indisponible');
        const result = await response.json();
        if (result.status !== 'Success' || !Array.isArray(result.books)) {
          throw new Error('Catalogue invalide');
        }
        if (request.signal.aborted) return;

        const receivedIds = new Set(result.books.map((book) => book.id));
        setBooks((current) => [
          ...current.filter((book) => !receivedIds.has(book.id)),
          ...result.books,
        ]);
      } catch {
        if (!request.signal.aborted) setLoadError('Catalogue partagé indisponible. Les livres de démonstration restent visibles.');
      }
    }

    void loadBooks();
    return () => request.abort();
  }, []);

  const normalizedQuery = normalizeSearchText(query);
  const filteredBooks = books.filter((book) =>
    normalizeSearchText(`${book.title} ${book.author}`).includes(normalizedQuery)
  );

  const handleBookShared = (newBook) => {
    setBooks((current) => [newBook, ...current.filter((book) => book.id !== newBook.id)]);
    setQuery('');
    setMessage(`« ${newBook.title} » a été partagé.`);
  };

  return (
    <>
      <Navbar />

      <main className="container py-4 py-lg-5">
        <section className="bg-primary text-white rounded-4 p-4 p-md-5 mb-4 mb-lg-5">
          <div className="row g-4 align-items-end">
            <div className="col-lg">
              <h1 className="display-4 mb-2">Échangez vos livres</h1>
              <p className="lead mb-0">Donnez une seconde vie aux livres que vous avez lus.</p>
            </div>
            <div className="col-lg-auto d-grid d-sm-block">
              <button
                className="btn btn-warning fw-semibold"
                type="button"
                data-bs-toggle="modal"
                data-bs-target="#partage"
              >
                Partager un livre
              </button>
            </div>
          </div>
        </section>

        <section id="catalogue" aria-labelledby="titre-catalogue">
          <div className="row g-3 align-items-end mb-4">
            <div className="col-md">
              <h2 id="titre-catalogue" className="mb-0">Livres à échanger</h2>
            </div>
            <div className="col-md-6 col-lg-5">
              <SearchBar query={query} onQueryChange={setQuery} />
            </div>
          </div>

          {loadError && <p className="alert alert-warning" role="status">{loadError}</p>}
          {message && <p className="alert alert-success text-break" role="status">{message}</p>}
          <BookGrid books={filteredBooks} />
        </section>
      </main>

      <ShareModal onSuccess={handleBookShared} />
    </>
  );
}

export default App;

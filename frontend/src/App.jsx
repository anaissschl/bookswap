import { useState } from 'react';
import initialBooks from './data/books';
import { normalizeSearchText } from './utils/text';
import Navbar from './components/layout/Navbar';
import BookGrid from './components/books/BookGrid';
import ShareButton from './components/share/ShareButton';
import ShareModal from './components/share/ShareModal';

function App() {
  const [books, setBooks] = useState(initialBooks);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  const normalizedQuery = normalizeSearchText(query);
  const filteredBooks = books.filter((book) =>
    normalizeSearchText(`${book.title} ${book.author}`).includes(normalizedQuery)
  );

  const handleBookShared = (newBook) => {
    setBooks((current) => [newBook, ...current]); // en tête de liste
    setMessage('Livre partagé avec succès !');
  };

  return (
    <>
      <Navbar query={query} onQueryChange={setQuery} />

      <main className="container py-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <h1 className="h2 mb-0">Livres disponibles à l'échange</h1>
          <ShareButton />
        </div>

        {message && <p className="text-success" role="status">{message}</p>}

        <BookGrid books={filteredBooks} />
      </main>

      <ShareModal onSuccess={handleBookShared} />
    </>
  );
}

export default App;

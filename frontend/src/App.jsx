import { useState } from 'react';
import books from './data/books';
import { normalizeSearchText } from './utils/text';
import Navbar from './components/layout/Navbar';
import BookGrid from './components/books/BookGrid';
import ShareButton from './components/share/ShareButton';
import ShareModal from './components/share/ShareModal';

function App() {
  const [query, setQuery] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [message, setMessage] = useState('');

  const normalizedQuery = normalizeSearchText(query);
  const filteredBooks = books.filter((book) =>
    normalizeSearchText(`${book.title} ${book.author}`).includes(normalizedQuery)
  );

  return (
    <>
      <Navbar query={query} onQueryChange={setQuery} />

      <main className="container py-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <h2 className="mb-0">Livres disponibles à l'échange</h2>
          <ShareButton onClick={() => setShowShare(true)} />
        </div>

        {message && (
          <p className="text-success" role="status">{message}</p>
        )}

        <BookGrid books={filteredBooks} />
      </main>

      <ShareModal
        show={showShare}
        onClose={() => setShowShare(false)}
        onSuccess={() => setMessage('Livre partagé avec succès !')}
      />
    </>
  );
}

export default App;
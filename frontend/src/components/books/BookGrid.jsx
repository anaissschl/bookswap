import BookCard from './BookCard';

function BookGrid({ books }) {
  if (books.length === 0) {
    return (
      <p className="py-4 text-center text-body-secondary" role="status">
        Aucun livre ne correspond à votre recherche.
      </p>
    );
  }

  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
      {books.map((book) => (
        <div key={book.id} className="col">
          <BookCard book={book} />
        </div>
      ))}
    </div>
  );
}

export default BookGrid;


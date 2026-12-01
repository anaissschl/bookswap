import BookCard from './BookCard';
import EmptyResults from './EmptyResults';

function BookGrid({ books }) {
  return (
    <div className="row g-4">
      {books.length === 0 ? (
        <EmptyResults />
      ) : (
        books.map((book) => (
          <div key={book.id} className="col-12 col-md-6 col-lg-4">
            <BookCard book={book} />
          </div>
        ))
      )}
    </div>
  );
}

export default BookGrid;


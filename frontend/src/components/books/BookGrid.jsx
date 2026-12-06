import BookCard from './BookCard';
import EmptyResults from './EmptyResults';

function BookGrid({ books }) {
  if (books.length === 0) return <EmptyResults />;

  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      {books.map((book) => (
        <div key={book.id} className="col">
          <BookCard book={book} />
        </div>
      ))}
    </div>
  );
}

export default BookGrid;


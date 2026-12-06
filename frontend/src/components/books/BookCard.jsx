function BookCard({ book }) {
  return (
    <article className="card book-card h-100 bg-white shadow-sm text-break">
      <img
        className="card-img-top object-fit-cover"
        src={book.image}
        alt={book.title}
      />
      <div className="card-body">
        <h3 className="card-title h5">{book.title}</h3>
        <p className="card-text fst-italic text-secondary">{book.author}</p>
        <p className="card-text text-body-secondary">{book.description}</p>
      </div>
    </article>
  );
}

export default BookCard;

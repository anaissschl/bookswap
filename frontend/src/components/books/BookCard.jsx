function BookCard({ book }) {
  return (
    <article className="card h-100">
      <div className="card-body d-flex align-items-start gap-3">
        <img
          className="book-cover flex-shrink-0 rounded-2 bg-body-tertiary object-fit-cover"
          src={book.image}
          alt=""
          loading="lazy"
        />
        <div className="text-break">
          <h3 className="card-title h5 mb-1">{book.title}</h3>
          <p className="card-text small text-body-secondary mb-2">{book.author}</p>
          <p className="card-text small">{book.description}</p>
        </div>
      </div>
    </article>
  );
}

export default BookCard;

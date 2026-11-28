import { Card } from 'react-bootstrap';

function BookCard({ book }) {
  return (
    <Card className="book-card h-100 shadow-sm">
      <Card.Img
        variant="top"
        src={book.image}
        alt={book.title}
        style={{ height: '200px', objectFit: 'cover' }}
      />
      <Card.Body>
        <Card.Title as="h3" className="h5">{book.title}</Card.Title>
        <Card.Text className="author fst-italic">{book.author}</Card.Text>
        <Card.Text className="description">{book.description}</Card.Text>
      </Card.Body>
    </Card>
  );
}

export default BookCard;
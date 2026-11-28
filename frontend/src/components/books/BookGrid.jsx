import { Row, Col } from 'react-bootstrap';
import BookCard from './BookCard';
import EmptyResults from './EmptyResults';

function BookGrid({ books }) {
  return (
    <Row xs={1} md={2} lg={3} className="g-4 books-grid">
      {books.length === 0 ? (
        <EmptyResults />
      ) : (
        books.map((book) => (
          <Col key={book.id}>
            <BookCard book={book} />
          </Col>
        ))
      )}
    </Row>
  );
}

export default BookGrid;
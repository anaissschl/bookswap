import { Form, Button } from 'react-bootstrap';

function SearchBar({ query, onQueryChange }) {
  const handleSubmit = (event) => {
    event.preventDefault(); // la recherche est déjà appliquée à la frappe
  };

  return (
    <Form className="d-flex my-2 my-md-0 mx-md-3" role="search" onSubmit={handleSubmit}>
      <Form.Control
        type="search"
        placeholder="Rechercher par titre ou auteur..."
        aria-label="Rechercher par titre ou auteur"
        className="me-2"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <Button variant="warning" type="submit" aria-label="Rechercher">🔍</Button>
    </Form>
  );
}

export default SearchBar;
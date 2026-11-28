import { Navbar as BsNavbar, Container, Nav } from 'react-bootstrap';
import SearchBar from './SearchBar';
import LocationItem from './LocationItem';

function Navbar({ query, onQueryChange }) {
  return (
    <BsNavbar expand="md" bg="dark" data-bs-theme="dark">
      <Container fluid>
        <BsNavbar.Brand href="#">📚 BookSwap</BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="menu" aria-label="Afficher le menu" />

        <BsNavbar.Collapse id="menu">
          <SearchBar query={query} onQueryChange={onQueryChange} />

          <Nav className="ms-md-auto">
            <Nav.Link href="#">Accueil</Nav.Link>
            <Nav.Link href="#">Mes livres</Nav.Link>
            <Nav.Link href="#">Messages</Nav.Link>
            <Nav.Link href="#">Profil</Nav.Link>
            <LocationItem />
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}

export default Navbar;
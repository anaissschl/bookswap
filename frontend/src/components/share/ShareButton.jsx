import { Button } from 'react-bootstrap';

function ShareButton({ onClick }) {
  return (
    <Button variant="warning" onClick={onClick}>
      📖 Partager un livre
    </Button>
  );
}

export default ShareButton;
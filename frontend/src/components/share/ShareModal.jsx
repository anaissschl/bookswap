import { useState } from 'react';
import { Modal, Form, Button, Row, Col, Alert } from 'react-bootstrap';
import useCamera from '../../hooks/useCamera';
import CameraCapture from './CameraCapture';

function ShareModal({ show, onClose, onSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const camera = useCamera({
  onCapture: (canvas) => localStorage.setItem('lastCoverPhoto', canvas.toDataURL('image/jpeg', 0.7)),
});

  const handleSubmit = async (event) => {
    event.preventDefault(); // pas de rechargement de la page
    setSubmitting(true);
    setError('');

    // FormData : tous les champs ayant un attribut "name"
    const formData = new FormData(event.currentTarget);
    // Ajouter l'image du canevas, si une photo a été prise
    const blob = await camera.getBlob();
    if (blob) {
    formData.append('cover', blob, 'cover.jpg');
    }

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        body: formData, // pas de Content-Type : le navigateur le gère
      });
      const result = await response.json();

      if (response.ok && result.status === 'Success') {
        onSuccess(result.book);
        onClose(); // fermeture uniquement en cas de succès
      } else {
        setError("Le serveur a refusé l'envoi. Réessayez.");
      }
    } catch (err) {
      console.error(err);
      setError('Serveur injoignable. Le formulaire reste ouvert.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title as="h3" className="h5">Partager un livre</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Row className="g-3">
            <Col xs={12} md={6}>
              <Form.Group controlId="title">
                <Form.Label>Titre</Form.Label>
                <Form.Control type="text" name="title" required />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group controlId="author">
                <Form.Label>Auteur</Form.Label>
                <Form.Control type="text" name="author" required />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group controlId="condition">
                <Form.Label>État du livre</Form.Label>
                <Form.Select name="condition" defaultValue="bon">
                  <option value="neuf">Comme neuf</option>
                  <option value="bon">Bon état</option>
                  <option value="use">Usé</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group controlId="year">
                <Form.Label>Année de publication</Form.Label>
                <Form.Control type="number" name="year" min="1000" max="2100" />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="description">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" name="description" rows={3} />
              </Form.Group>
            </Col>
            <Col xs={12}>
                <CameraCapture camera={camera} />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Envoi…' : 'Partager'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ShareModal;
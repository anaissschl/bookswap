import { useEffect, useRef, useState } from 'react';
import Modal from 'bootstrap/js/dist/modal';
import useCamera from '../../hooks/useCamera';
import CameraCapture from './CameraCapture';

function ShareModal({ onSuccess }) {
  const modalRef = useRef(null);
  const formRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const camera = useCamera();
  const { getBlob, reset } = camera;

  useEffect(() => {
    const modal = modalRef.current;
    const form = formRef.current;

    function resetForm() {
      form.reset();
      reset();
      setError('');
    }

    modal.addEventListener('hidden.bs.modal', resetForm);
    return () => {
      modal.removeEventListener('hidden.bs.modal', resetForm);
      Modal.getInstance(modal)?.dispose();
    };
  }, [reset]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const modal = modalRef.current;
    const keepOpen = (event) => event.preventDefault();
    modal.addEventListener('hide.bs.modal', keepOpen);
    setSubmitting(true);
    setError('');

    let book;
    try {
      const formData = new FormData(event.currentTarget);
      const photo = await getBlob();
      if (photo) formData.append('cover', photo, 'cover.jpg');

      const response = await fetch('/api/books', { method: 'POST', body: formData });
      const result = await response.json();

      if (response.ok && result.status === 'Success') {
        book = result.book;
      } else {
        setError("Le serveur a refusé l’envoi. Réessayez.");
      }
    } catch {
      setError('Impossible d’envoyer le livre. Réessayez.');
    } finally {
      modal.removeEventListener('hide.bs.modal', keepOpen);
      setSubmitting(false);
    }

    if (book) {
      onSuccess(book);
      Modal.getInstance(modal)?.hide();
    }
  }

  return (
    <div
      id="partage"
      className="modal"
      tabIndex={-1}
      aria-labelledby="titre-partage"
      aria-hidden="true"
      ref={modalRef}
    >
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <form className="modal-content" ref={formRef} onSubmit={handleSubmit}>
          <div className="modal-header">
            <h2 id="titre-partage" className="modal-title fs-4">Partager un livre</h2>
            <button
              className="btn-close"
              type="button"
              data-bs-dismiss="modal"
              aria-label="Fermer"
              disabled={submitting}
            />
          </div>

          <div className="modal-body">
            {error && <p className="alert alert-danger" role="alert">{error}</p>}

            <fieldset className="row g-3" disabled={submitting}>
              <div className="col-md-6">
                <label className="form-label" htmlFor="title">Titre</label>
                <input className="form-control" id="title" name="title" required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="author">Auteur</label>
                <input className="form-control" id="author" name="author" required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="condition">État du livre</label>
                <select className="form-select" id="condition" name="condition" defaultValue="bon">
                  <option value="neuf">Comme neuf</option>
                  <option value="bon">Bon état</option>
                  <option value="use">Usé</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="year">Année de publication</label>
                <input className="form-control" id="year" name="year" type="number" min="1000" max="2100" />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="description">Description</label>
                <textarea className="form-control" id="description" name="description" rows={3} />
              </div>
              <div className="col-12">
                <CameraCapture camera={camera} />
              </div>
            </fieldset>
          </div>

          <div className="modal-footer">
            <button className="btn btn-outline-secondary" type="button" data-bs-dismiss="modal" disabled={submitting}>
              Annuler
            </button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Envoi…' : 'Partager'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ShareModal;

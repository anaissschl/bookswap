import { useEffect, useRef, useState } from 'react';
import Modal from 'bootstrap/js/dist/modal';
import useCamera from '../../hooks/useCamera';
import CameraCapture from './CameraCapture';

function saveCover(canvas) {
  localStorage.setItem('lastCoverPhoto', canvas.toDataURL('image/jpeg', 0.7));
}

function ShareModal({ onSuccess }) {
  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const titleRef = useRef(null);
  const sessionRef = useRef(null);
  const submittingRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const camera = useCamera({ onCapture: saveCover });
  const { stop, reset } = camera;

  useEffect(() => {
    const dialog = dialogRef.current;
    const handleShown = () => {
      // Associe les réponses d'envoi à cette ouverture de la modale.
      sessionRef.current = {};
      titleRef.current.focus();
    };
    const handleHide = () => {
      sessionRef.current = null;
      stop();
    };
    const resetForm = () => {
      formRef.current.reset();
      reset();
      setError('');
    };

    dialog.addEventListener('shown.bs.modal', handleShown);
    dialog.addEventListener('hide.bs.modal', handleHide);
    dialog.addEventListener('hidden.bs.modal', resetForm);
    return () => {
      sessionRef.current = null;
      dialog.removeEventListener('shown.bs.modal', handleShown);
      dialog.removeEventListener('hide.bs.modal', handleHide);
      dialog.removeEventListener('hidden.bs.modal', resetForm);
    };
  }, [stop, reset]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const session = sessionRef.current;
    if (!session || submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    let shouldClose = false;
    const reportError = (message) => {
      if (sessionRef.current === session) setError(message);
    };

    try {
      const formData = new FormData(event.currentTarget);
      const blob = await camera.getBlob();
      if (camera.hasPhoto && !blob) {
        reportError("Impossible de préparer la photo pour l'envoi.");
        return;
      }
      if (blob) formData.append('cover', blob, 'cover.jpg');

      const response = await fetch('/api/books', { method: 'POST', body: formData });
      const result = await response.json();

      if (response.ok && result.status === 'Success') {
        onSuccess(result.book);
        shouldClose = true;
      } else {
        reportError("Le serveur a refusé l'envoi. Réessayez.");
      }
    } catch (err) {
      console.error(err);
      reportError('Serveur injoignable. Le formulaire reste ouvert.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      if (shouldClose && sessionRef.current === session) Modal.getInstance(dialogRef.current)?.hide();
    }
  };

  return (
    <div className="modal fade" ref={dialogRef} id="share-modal" tabIndex={-1} aria-labelledby="share-modal-title" aria-hidden="true">
      <div className="modal-dialog modal-lg">
        <form className="modal-content overflow-hidden shadow-dialog" ref={formRef} onSubmit={handleSubmit}>
          <div className="modal-header">
            <h2 className="modal-title h5" id="share-modal-title">Partager un livre</h2>
            <button className="btn-close" type="button" data-bs-dismiss="modal" aria-label="Fermer" />
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="title">Titre</label>
                <input className="form-control" ref={titleRef} id="title" type="text" name="title" required />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="author">Auteur</label>
                <input className="form-control" id="author" type="text" name="author" required />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="condition">État du livre</label>
                <select className="form-select" id="condition" name="condition" defaultValue="bon">
                  <option value="neuf">Comme neuf</option>
                  <option value="bon">Bon état</option>
                  <option value="use">Usé</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="year">Année de publication</label>
                <input className="form-control" id="year" type="number" name="year" min="1000" max="2100" />
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="description">Description</label>
                <textarea className="form-control" id="description" name="description" rows={3} />
              </div>

              <div className="col-12">
                <CameraCapture camera={camera} disabled={submitting} />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" type="button" data-bs-dismiss="modal" disabled={submitting}>Annuler</button>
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

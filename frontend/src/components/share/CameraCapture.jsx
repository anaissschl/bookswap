import { Button, Alert } from 'react-bootstrap';

function CameraCapture({ camera }) {
  const { videoRef, canvasRef, isOpen, hasPhoto, error, open, capture } = camera;

  return (
    <div>
      <p className="form-label mb-2">Photo de la couverture</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="d-flex flex-wrap gap-2">
        {!isOpen && (
          <Button variant="outline-secondary" onClick={open}>
            📷 {hasPhoto ? 'Reprendre la photo' : 'Prendre une photo'}
          </Button>
        )}
        {isOpen && (
          <Button variant="success" onClick={capture}>
            📸 Capturer
          </Button>
        )}
      </div>

      <div className="mt-3 text-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`rounded ${isOpen ? '' : 'd-none'}`}
          style={{ width: '100%', maxHeight: '50vh', objectFit: 'contain', background: '#000' }}
        />
        <canvas
          ref={canvasRef}
          className={`rounded border ${hasPhoto && !isOpen ? '' : 'd-none'}`}
          style={{ width: '100%', height: 'auto', maxHeight: '50vh', objectFit: 'contain' }}
        />
      </div>
    </div>
  );
}

export default CameraCapture;
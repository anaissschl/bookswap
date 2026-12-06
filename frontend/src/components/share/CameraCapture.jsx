function CameraCapture({ camera, disabled }) {
  const { videoRef, canvasRef, isOpen, hasPhoto, error, open, capture } = camera;

  return (
    <div>
      <p className="form-label mb-2">Photo de la couverture</p>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="d-flex flex-wrap gap-2">
        {!isOpen && (
          <button className="btn btn-outline-secondary" type="button" onClick={open} disabled={disabled}>
            📷 {hasPhoto ? 'Reprendre la photo' : 'Prendre une photo'}
          </button>
        )}
        {isOpen && (
          <button className="btn btn-success" type="button" onClick={capture} disabled={disabled}>
            📸 Capturer
          </button>
        )}
      </div>

      <div className="mt-3 text-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-100 mh-camera rounded object-fit-contain bg-black ${isOpen ? '' : 'd-none'}`}
        />
        <canvas
          ref={canvasRef}
          className={`w-100 h-auto mh-camera rounded border object-fit-contain ${hasPhoto && !isOpen ? '' : 'd-none'}`}
        />
      </div>
    </div>
  );
}

export default CameraCapture;

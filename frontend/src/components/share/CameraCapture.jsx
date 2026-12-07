function CameraCapture({ camera }) {
  const { videoRef, canvasRef, status, error, open, capture } = camera;

  return (
    <div>
      <p className="form-label mb-2">Photo de la couverture (facultative)</p>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}

      {status === 'video' ? (
        <button className="btn btn-success" type="button" onClick={capture}>Capturer</button>
      ) : (
        <button className="btn btn-outline-secondary" type="button" onClick={open} disabled={status === 'opening'}>
          {status === 'photo' ? 'Reprendre la photo' : 'Activer la caméra'}
        </button>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="camera-preview mt-3 w-100 rounded-2 bg-dark object-fit-contain"
        hidden={status !== 'video'}
      />
      <canvas
        ref={canvasRef}
        className="camera-preview mt-3 w-100 rounded-2 object-fit-contain"
        role="img"
        aria-label="Aperçu de la couverture"
        hidden={status !== 'photo'}
      />
    </div>
  );
}

export default CameraCapture;

import { useState, useRef, useCallback, useEffect } from 'react';

function useCamera({ onCapture } = {}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(null);

  const [status, setStatus] = useState('idle');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [error, setError] = useState('');
  const isOpen = status === 'open' || status === 'ready';

  const release = useCallback(() => {
    requestRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stop = useCallback(() => {
    release();
    setStatus('idle');
  }, [release]);

  const reset = useCallback(() => {
    setHasPhoto(false);
    setError('');
  }, []);

  const open = useCallback(async () => {
    if (requestRef.current || streamRef.current) return;
    const request = {};
    requestRef.current = request;
    setStatus('opening');
    setError('');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Caméra inaccessible dans ce navigateur ou sur cette page.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });

      // Une demande peut se terminer après la fermeture de la modale.
      if (requestRef.current !== request) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setHasPhoto(false);
      setStatus('open');
    } catch (err) {
      if (requestRef.current !== request) return;
      setStatus('idle');
      setError("Impossible d'accéder à la caméra : " + err.message);
    } finally {
      if (requestRef.current === request) requestRef.current = null;
    }
  }, []);

  // Une fois la <video> affichée, on lui attache le flux
  useEffect(() => {
    if (isOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isOpen]);

  const markReady = () => setStatus((current) => current === 'open' ? 'ready' : current);

  // Copie l'image courante de la vidéo dans le canevas
  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!streamRef.current || !video?.videoWidth || !video.videoHeight || !context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    setHasPhoto(true);
    stop();
    try {
      onCapture?.(canvas);
    } catch {
      setError("La photo n'a pas pu être enregistrée localement. Elle reste disponible pour l'envoi.");
    }
  }, [onCapture, stop]);
  
  // Convertit le canevas en fichier (Blob) pour l'envoi
  const getBlob = useCallback(
    () =>
      new Promise((resolve) => {
        if (!hasPhoto || !canvasRef.current) return resolve(null);
        canvasRef.current.toBlob(resolve, 'image/jpeg', 0.85);
      }),
    [hasPhoto]
  );

  useEffect(() => release, [release]);

  return {
    videoRef, canvasRef, isOpen, isOpening: status === 'opening', canCapture: status === 'ready',
    hasPhoto, error, open, markReady, capture, stop, reset, getBlob,
  };
}

export default useCamera;

import { useState, useRef, useCallback, useEffect } from 'react';

function useCamera({ onCapture } = {}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [error, setError] = useState('');

  // Coupe la caméra (voyant éteint, ressources libérées)
  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsOpen(false);
  }, []);

  // Ouvre la caméra et affiche le flux dans la balise <video>
  const open = useCallback(async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // caméra arrière sur mobile
      });
      streamRef.current = stream;
      setHasPhoto(false);
      setIsOpen(true); // la <video> est rendue, puis l'effet ci-dessous la branche
    } catch (err) {
      console.error(err);
      setError("Impossible d'accéder à la caméra : " + err.message);
    }
  }, []);

  // Une fois la <video> affichée, on lui attache le flux
  useEffect(() => {
    if (isOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isOpen]);

  // Copie l'image courante de la vidéo dans le canevas
  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    setHasPhoto(true);
    stop();
    if (onCapture) onCapture(canvas);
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

  // Éteint la caméra si le composant est démonté
  useEffect(() => stop, [stop]);

  return { videoRef, canvasRef, isOpen, hasPhoto, error, open, capture, stop, getBlob };
}

export default useCamera;
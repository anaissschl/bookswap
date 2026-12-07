import { useCallback, useEffect, useRef, useState } from 'react';

function useCamera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(0);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    requestRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    if (canvasRef.current) canvasRef.current.width = 0;
    setStatus('idle');
    setError('');
  }, [stop]);

  useEffect(() => stop, [stop]);

  async function open() {
    const request = ++requestRef.current;
    setStatus('opening');
    setError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });

      if (request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setStatus('video');
    } catch {
      if (request === requestRef.current) {
        setStatus(status);
        setError('Impossible d’accéder à la caméra.');
      }
    }
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      setError('Attendez que l’image de la caméra apparaisse.');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    stop();
    setError('');
    setStatus('photo');
  }

  function getBlob() {
    if (status !== 'photo') return null;
    return new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/jpeg', 0.85));
  }

  return { videoRef, canvasRef, status, error, open, capture, getBlob, reset };
}

export default useCamera;

const openCameraBtn = document.getElementById('open-camera');
const snapBtn       = document.getElementById('snap-btn');
const video         = document.getElementById('camera-video');
const canvas        = document.getElementById('photo-canvas');

let stream = null;

// 1. Clic sur "Prendre une photo" : ouvrir la caméra
openCameraBtn.addEventListener('click', async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }   // caméra arrière sur mobile
        });
        video.srcObject = stream;
        video.classList.remove('d-none');
        snapBtn.classList.remove('d-none');
        canvas.classList.add('d-none');
    } catch (error) {
        console.error(error);
        alert("Impossible d'accéder à la caméra : " + error.message);
    }
});

// 2. Clic sur "Capturer" : dessiner l'image courante de la vidéo dans le canevas
snapBtn.addEventListener('click', () => {
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.classList.remove('d-none');
    stopCamera();
});

// 3. Couper la caméra (voyant éteint, ressources libérées)
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    video.srcObject = null;
    video.classList.add('d-none');
    snapBtn.classList.add('d-none');
}

// Si on ferme le modal sans capturer, on éteint la caméra
document.getElementById('shareModal').addEventListener('hidden.bs.modal', stopCamera);

// Question 03 

const form       = document.getElementById('share-form');
const modalEl    = document.getElementById('shareModal');

form.addEventListener('submit', async (event) => {
    event.preventDefault();                       // empêche le rechargement de la page

    // 1. FormData : tous les champs ayant un attribut "name"
    const formData = new FormData(form);

    // 2. Ajouter l'image du canevas (si une photo a été prise)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!canvas.classList.contains('d-none') && blob) {
        formData.append('cover', blob, 'cover.jpg');
    }

    // 3. Envoi au back-end
    try {
        const response = await fetch('/api/books', {
            method: 'POST',
            body: formData            // pas de header Content-Type : le navigateur le gère
        });
        const result = await response.json();

        if (response.ok && result.status === 'Success') {
            // Succès : on ferme et on remet le formulaire à zéro
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
            form.reset();
            canvas.classList.add('d-none');
        } else {
            alert("Le serveur a refusé l'envoi. Réessayez.");   // le formulaire reste ouvert
        }
    } catch (error) {
        console.error(error);
        alert('Serveur injoignable. Le formulaire reste ouvert.');
    }
});

// Pour la question 05
/* const canvas  = document.getElementById('photo-canvas');
const form    = document.getElementById('share-form');
const modalEl = document.getElementById('shareModal');

// Même fonction que pour la photo de profil, avec les éléments de ce formulaire
const coverCamera = setupCamera({
    openBtn: document.getElementById('open-camera'),
    snapBtn: document.getElementById('snap-btn'),
    video:   document.getElementById('camera-video'),
    canvas:  canvas,
    onCapture: (c) => savePhotoLocally(c, 'lastCoverPhoto')   // stockage local en plus
});

modalEl.addEventListener('hidden.bs.modal', coverCamera.stop);
Refactoriser, c'est réorganiser le code existant sans changer son comportement visible, pour le rendre plus propre, plus réutilisable et plus facile à maintenir.
*/

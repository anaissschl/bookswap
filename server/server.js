const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Fichiers du projet
app.use(express.static(path.join(__dirname, 'public')));

// Bootstrap servi depuis node_modules
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));

// pour la police d'écriture 
app.use('/fonts/poppins', express.static(path.join(__dirname, 'node_modules/@fontsource/poppins')));


const multer = require('multer');

// Le fichier reste en mémoire (pas écrit sur le disque), limité à 5 Mo
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

app.post('/api/books', upload.single('cover'), (req, res) => {
    const { title, author, condition, year, description } = req.body;

    // Validation minimale : titre et auteur obligatoires
    if (!title || !author) {
        return res.status(400).json({ status: 'Failure' });
    }

    console.log('Livre reçu :', { title, author, condition, year, description });
    console.log('Photo reçue :', req.file ? `${req.file.size} octets` : 'aucune');

    res.json({ status: 'Success' });
});

// Gestion des erreurs multer (ex. fichier trop gros)
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ status: 'Failure' });
});

app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
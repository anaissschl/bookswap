const express = require('express');
const multer = require('multer');

const app = express();
const PORT = 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.post('/api/books', upload.single('cover'), (req, res) => {
  const { title, author, condition, year, description } = req.body;

  if (!title || !author) {
    return res.status(400).json({ status: 'Failure' });
  }

  console.log('Livre reçu :', { title, author, condition, year, description });
  console.log('Photo reçue :', req.file ? `${req.file.size} octets` : 'aucune');

  // L'image reste en mémoire : on la renvoie en data URL pour l'afficher
  const image = req.file
    ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    : 'https://placehold.co/200x300?text=Sans+photo';

  res.json({
    status: 'Success',
    book: {
      id: Date.now(),
      title,
      author,
      description: description || 'Aucune description.',
      image,
    },
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ status: 'Failure' });
});

app.listen(PORT, () => {
  console.log(`API lancée sur http://localhost:${PORT}`);
});
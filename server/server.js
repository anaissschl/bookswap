const express = require('express');
const multer = require('multer');
const initialBooks = require('../shared/books.json');

const app = express();
const PORT = 3000;
const books = [...initialBooks];
let nextBookId = Math.max(...initialBooks.map((book) => book.id)) + 1;
const webOrigins = new Set([
  'http://localhost:8081',
  'http://127.0.0.1:8081',
  ...(process.env.BOOKSWAP_WEB_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.use('/api/books', (req, res, next) => {
  const origin = req.get('Origin');
  res.vary('Origin');
  if (webOrigins.has(origin)) res.set('Access-Control-Allow-Origin', origin);
  next();
});

app.get('/api/books', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'Success', books });
});

app.post('/api/books', upload.single('cover'), (req, res) => {
  const { title, author, year, description } = req.body ?? {};
  const publicationYear = Number(year);
  if (typeof title !== 'string' || !title.trim() || typeof author !== 'string' || !author.trim() ||
      (year && (!Number.isInteger(publicationYear) || publicationYear < 1000 || publicationYear > 2100))) {
    return res.status(400).json({ status: 'Failure' });
  }

  // Les clients utilisent la même URL de couverture, y compris après un GET.
  const image = req.file
    ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    : 'https://placehold.co/200x300?text=Sans+photo';

  const book = {
    id: nextBookId++,
    title: title.trim(),
    author: author.trim(),
    description: typeof description === 'string' && description.trim() || 'Aucune description.',
    image,
  };
  books.unshift(book);
  res.json({ status: 'Success', book });
});

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ status: 'Failure' });
  console.error(err);
  res.status(500).json({ status: 'Failure' });
});

app.listen(PORT, () => {
  console.log(`API lancée sur http://localhost:${PORT}`);
});

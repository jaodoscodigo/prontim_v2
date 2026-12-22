import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

app.use('/dados', express.static(path.join(__dirname, 'dados'), {
  dotfiles: 'ignore',
  fallthrough: true,
}));

// Arquivos do app instalável (PWA); a lista é explícita para não expor o server.js nem outros arquivos do projeto.
app.use('/icons', express.static(path.join(__dirname, 'icons'), { dotfiles: 'ignore', fallthrough: false }));
app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json').sendFile(path.join(__dirname, 'manifest.webmanifest'));
});
app.get('/sw.js', (_req, res) => {
  res.set('Cache-Control', 'no-cache').type('application/javascript').sendFile(path.join(__dirname, 'sw.js'));
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('*', (req, res) => {
  if (req.path.includes('.')) {
    return res.status(404).end();
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Prontim v2 listening on http://${HOST}:${PORT}`);
});

import express from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 3001);
const dataPath = fileURLToPath(new URL('../data/service-usage.json', import.meta.url));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/usage', async (_request, response, next) => {
  try {
    const data = await readFile(dataPath, 'utf8');
    response.json(JSON.parse(data));
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: 'Unable to read service usage data.' });
});

app.listen(port, () => {
  console.log(`Service usage API listening at http://localhost:${port}`);
});

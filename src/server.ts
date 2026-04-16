import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 4611);
const app = createApp();

app.listen(port, () => {
  console.log(`[migration-wave-planner] listening on http://localhost:${port}`);
});

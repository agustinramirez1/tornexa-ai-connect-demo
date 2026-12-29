import { createApp } from './app.ts';
const port = Number(process.env.PORT ?? 4606);
const host = process.env.HOST ?? '127.0.0.1';
createApp().listen(port, host, () => console.log(`Tornexa demo listening on http://${host}:${port}`));

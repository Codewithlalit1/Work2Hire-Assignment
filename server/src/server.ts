import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const server = createApp(config.CLIENT_ORIGIN).listen(config.PORT, () => {
  console.info(`Folio API listening at http://localhost:${config.PORT}`);
});
server.requestTimeout = 30_000;
server.headersTimeout = 15_000;

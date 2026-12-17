import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createGeminiProvider } from './gemini.js';

const config = loadConfig();
const provider = createGeminiProvider(config.GEMINI_API_KEY, config.GEMINI_MODEL);
const server = createApp(config.CLIENT_ORIGIN, provider, true).listen(config.PORT, () => {
  console.info(`Folio listening at http://localhost:${config.PORT}`);
});
server.requestTimeout = 30_000;
server.headersTimeout = 15_000;

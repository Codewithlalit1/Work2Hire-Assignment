import express from 'express';

const app = express();
const port = 3001;

app.listen(port, () => console.info(`Folio API listening on port ${port}`));

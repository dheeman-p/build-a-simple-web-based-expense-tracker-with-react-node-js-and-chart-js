import { createApp } from './app.js';
import { initDb } from './db.js';

const port = process.env.PORT || 3001;
const db = await initDb();
const app = await createApp({ db });

app.listen(port, () => {
  console.log(`Expense API listening on http://localhost:${port}`);
});

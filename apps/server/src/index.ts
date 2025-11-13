import 'dotenv/config';
import { connect } from './lib/db';
import app from './app';

const port = Number(process.env.PORT) || 4000;

async function start() {
  try {
    await connect();
  } catch (err) {
    // Proceed to start even if connect throws; logs are emitted by connect
  }

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start();

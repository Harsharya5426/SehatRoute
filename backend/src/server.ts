import app from './app.js';
import { config } from './config.js';
import { connectDB } from './db.js';
import { seedDatabase } from './seed/seedData.js';

async function bootstrap() {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(config.port, () => {
      console.log(`[SehatRoute MERN Backend] Server listening at http://localhost:${config.port}`);
      console.log(`[SehatRoute MERN Backend] Health Check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('[Bootstrap Error]', (error as Error).message);
    process.exit(1);
  }
}

bootstrap();

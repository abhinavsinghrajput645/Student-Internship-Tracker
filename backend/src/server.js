import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { seedDemoData } from "./utils/seed.js";

const startServer = async () => {
  try {
    await connectDatabase();
    if (env.useInMemoryDb) {
      await seedDemoData();
    }
    app.listen(env.port, () => {
      console.log(`InternTrack AI backend running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

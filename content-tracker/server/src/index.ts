import app from "./app.js";
import { connectDB } from "./db/index.js";
import { env } from "./config/env.js";

async function bootstrap() {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`,
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);

    process.exit(1);
  }
}

bootstrap();
import app from "./app";
import { connectDB } from "./config/db";

const port = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn(
      "Failed to connect to MongoDB. Server is starting in degraded mode.",
    );
  }

  app.listen(port, () => {
    console.log("Server is running on port: " + port);
  });
};

startServer();

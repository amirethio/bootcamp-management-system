import mongoose from "mongoose";

function buildConnectionHelp(error: unknown) {
  if (error instanceof Error) {
    const message = error?.message || "";

    if (
      message.includes("querySrv") ||
      message.includes("ESERVFAIL") ||
      message.includes("ENOTFOUND")
    ) {
      return [
        "MongoDB Atlas SRV lookup failed.",
        "Your network or DNS resolver could not resolve the `mongodb+srv://` address.",
        "If this keeps happening, add a standard Atlas connection string as `MONGO_URI_DIRECT` in `server/.env` and keep `MONGO_URI` as a fallback.",
      ].join(" ");
    }
  }

  return null;
}

const connectDB = async () => {
  const fallbackUri = "mongodb://127.0.0.1:27017/bootcamp-management-system";
  const useFallback = !process.env.MONGO_URI_DIRECT && !process.env.MONGO_URI;
  const uri =
    process.env.MONGO_URI_DIRECT || process.env.MONGO_URI || fallbackUri;

  if (useFallback) {
    console.warn(
      "No MongoDB environment variable found. Falling back to local MongoDB at",
      fallbackUri,
    );
  }

  try {
    const connectOptions: mongoose.ConnectOptions = {
      serverSelectionTimeoutMS: useFallback ? 2000 : 10000,
    };
    const conn = await mongoose.connect(uri, connectOptions);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error : unknown) {
    console.error(`Error: ${ (error as Error).message }`);
    const help = buildConnectionHelp(error);
    if (help) {
      console.error(help);
    }

    if (useFallback) {
      console.warn(
        "Fallback MongoDB connection failed. Server will continue in degraded mode.",
      );
      return;
    }

    throw error;
  }
};

export default connectDB;

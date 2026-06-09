
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middlewares/errorHandler";
import indexRoute from "./routes/index.route";
import { sanitizeBody } from "./middlewares/sanitizer";

dotenv.config();
const app = express();
const corsOptions = {
  origin: [
    "http://localhost:3000",
    "https://crummy-trinity-entree.ngrok-free.dev",
  ],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(sanitizeBody)
app.use(errorHandler)

app.use('/api',indexRoute)


export default app;


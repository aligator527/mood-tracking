// Vercel serverless entry point. Wraps the Express app so the same backend
// runs locally (server.ts) and on Vercel (this handler).
import { createApp } from "../server/src/app.js";

const app = createApp();

export default app;

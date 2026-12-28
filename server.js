import express from "express";
import colors from "colors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import products from "./routes/ProductRoute.js";
import cors from "cors";
import users from "./routes/userRoute.js";
import errorHandler from "./middlewares/errorHandler.js";
import notFound from "./middlewares/notFound.js";
import carts from "./routes/cartRoute.js";
import orders from "./routes/orderRoute.js";

dotenv.config();
const app = express();
app.disable("x-powered-by");

// CLIENT_ORIGIN is a comma-separated list of allowed sites, e.g. https://proshop.vercel.app
// When it is not set, every origin is allowed (fine for local development only).
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : undefined));
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
  });
  next();
});
connectDB();

app.get("/api/health", (req, res) => res.send({ ok: true }));
app.use("/api/products", products);
app.use("/api/user", users);
app.use("/api/cart", carts);
app.use("/api/orders", orders);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`server is running on port ${PORT}`.yellow.bold.underline)
);

export default app;

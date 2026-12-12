import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { engine } from "express-handlebars";
import routes from "./routes/index.js";
import { notFound } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { formatDate, formatDateTime } from "./utils/format.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.engine("hbs", engine({
  extname: ".hbs",
  defaultLayout: "main",
  layoutsDir: path.join(__dirname, "views/layouts"),
  partialsDir: path.join(__dirname, "views/partials"),
  helpers: {
    formatDate,
    formatDateTime,
    eq: (a, b) => a === b,
    json: (value) => JSON.stringify(value)
  }
}));

app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: process.env.NODE_ENV === "production" ? "1d" : 0
}));

app.use(routes);
app.use(notFound);
app.use(errorHandler);

export default app;

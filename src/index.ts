import express from "express";
import routes from "./http/routes";
import { errorHandler } from "./http/middleware/errorHandler";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(routes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
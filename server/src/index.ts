import { env } from "./config/env";
import { app } from "./app";

app.listen(env.port, () => {
  console.log(`G-Invoicer API listening on port ${env.port}`);
});

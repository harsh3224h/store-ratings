import express from "express";
import cors from "cors";
import { router as userRouter } from "./routes/users.route.ts";
import { router as storeRouter } from "./routes/store.routes.ts";
import { router as storeOwnerRoute } from "./routes/owner.routes.ts";

const app = express();
const PORT = 8000;

// middlewares
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ message: "Welcome to home route" });
});

app.use("/users", userRouter);
app.use("/store", storeRouter);
app.use("/owner", storeOwnerRoute);

app.listen(PORT, () => console.log(`Server is up and running at port ${PORT}`));

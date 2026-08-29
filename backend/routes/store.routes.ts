import express from "express";
import {
  submitStoreRating,
  updateRating,
  displayAllStore,
} from "../controllers/users.controllers.ts";
import {} from "../controllers/admin.controllers.ts";
import { ensureAuthenticated } from "../middlewares/auth.middleware.ts";
export const router = express.Router();

router.post("/new/rating", ensureAuthenticated, submitStoreRating);
router.post("/update/rating", ensureAuthenticated, updateRating);
router.get("/get", ensureAuthenticated, displayAllStore);

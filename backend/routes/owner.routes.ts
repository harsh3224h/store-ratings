import express from "express";
import {
  getAverageRating,
  ratedUsers,
} from "../controllers/storeOwner.controllers.ts";
import { ensureAuthenticated } from "../middlewares/auth.middleware.ts";
export const router = express.Router();

router.get("/ratings", ensureAuthenticated, getAverageRating);
router.get("/users", ensureAuthenticated, ratedUsers);

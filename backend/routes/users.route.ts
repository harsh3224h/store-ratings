import express from "express";
import {
  handleUserSignUp,
  updateAccountPassword,
  handleUserDeletion,
  handleUserLogIn,
  getProfile,
} from "../controllers/users.controllers.ts";
import { ensureAdmin } from "../middlewares/admin.middleware.ts";
import {
  getInfo,
  createUser,
  createStore,
  countData,
  displayStores,
  displayUsers,
} from "../controllers/admin.controllers.ts";
import { ensureAuthenticated } from "../middlewares/auth.middleware.ts";

export const router = express.Router();

// public & user account routes
router.post("/signup", handleUserSignUp);
router.post("/login", handleUserLogIn);
router.get("/me", ensureAuthenticated, getProfile);
router.post("/update/password", ensureAuthenticated, updateAccountPassword);
router.post("/account/delete", ensureAuthenticated, handleUserDeletion);

// admin route
router.post("/admin/about", ensureAuthenticated, ensureAdmin, getInfo);
router.post("/admin/create/user", ensureAuthenticated, ensureAdmin, createUser);
router.post(
  "/admin/create/store",
  ensureAuthenticated,
  ensureAdmin,
  createStore,
);
router.get("/admin/get/data", ensureAuthenticated, ensureAdmin, countData);
router.get(
  "/admin/get/stores",
  ensureAuthenticated,
  ensureAdmin,
  displayStores,
);
router.get("/admin/get/users", ensureAuthenticated, ensureAdmin, displayUsers);

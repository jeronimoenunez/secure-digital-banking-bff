import { Router } from "express";
import { postLogin, postRefresh, postLogout } from "./auth.controller.js";
import { requireAuth } from "../../middlewares/auth.js";

export const authRouter = Router();

authRouter.post("/login", postLogin);
authRouter.post("/refresh", postRefresh);
authRouter.post("/logout", requireAuth, postLogout);
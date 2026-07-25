import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/request-verification", authController.requestVerification);
router.post("/verify-otp", authController.verifyOtp);
router.get("/profile", authenticate, authController.getProfile);
router.patch("/profile", authenticate, authController.updateProfile);
router.post("/fcm-token", authenticate, authController.registerFcmToken);

export default router;

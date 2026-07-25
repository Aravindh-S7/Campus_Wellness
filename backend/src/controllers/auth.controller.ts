import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";

export async function requestVerification(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }
    const result = await authService.requestVerification(email);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      res.status(400).json({ error: "Email and OTP are required" });
      return;
    }
    const result = await authService.verifyOtp(email, otp);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await authService.getProfile(req.anonymous_id!);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await authService.updateProfile(req.anonymous_id!, req.body);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function registerFcmToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ error: 'FCM token is required' });
      return;
    }
    const { storeFcmToken } = require('../services/notification.service');
    await storeFcmToken(req.anonymous_id!, token);
    res.json({ message: 'FCM token registered' });
  } catch (err) {
    next(err);
  }
}

import { Request, Response, NextFunction } from "express";
import * as triageService from "../services/triage.service";

export async function scanMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }
    const result = triageService.scanMessage(message);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCurrentTier(req: Request, res: Response, next: NextFunction) {
  try {
    const tier = await triageService.getCurrentTier(req.anonymous_id!);
    res.json({ tier });
  } catch (err) {
    next(err);
  }
}

export async function escalateTier(req: Request, res: Response, next: NextFunction) {
  try {
    const { tier, source, reasoning } = req.body;
    if (!tier || !source) {
      res.status(400).json({ error: "Tier and source are required" });
      return;
    }
    await triageService.escalateTier(req.anonymous_id!, tier, source, reasoning || {});
    res.json({ message: "Tier escalated" });
  } catch (err) {
    next(err);
  }
}

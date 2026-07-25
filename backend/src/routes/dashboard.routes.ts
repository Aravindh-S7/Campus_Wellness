import { Router, Request, Response } from "express";

const router = Router();

router.get("/stats", (_req: Request, res: Response) => {
  res.json({ message: "Dashboard stats - not yet implemented" });
});

router.get("/trends", (_req: Request, res: Response) => {
  res.json({ message: "Dashboard trends - not yet implemented" });
});

export default router;

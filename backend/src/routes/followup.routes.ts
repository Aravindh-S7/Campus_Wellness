import { Router, Request, Response } from "express";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Follow-ups - not yet implemented" });
});

router.post("/:id/respond", (_req: Request, res: Response) => {
  res.json({ message: "Respond to follow-up - not yet implemented" });
});

export default router;

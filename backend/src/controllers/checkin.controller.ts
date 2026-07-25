import { Request, Response, NextFunction } from "express";
import * as checkinService from "../services/checkin.service";

export async function submitCheckIn(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { answers, contextTags } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
      res.status(400).json({ error: "Answers array is required" });
      return;
    }
    // Normalize answers: accept either {question_id, value} or {question_id, score}
    const normalizedAnswers = answers.map((a: any) => ({
      question_id: a.question_id,
      value: a.value ?? a.score ?? 0,
    }));
    const result = await checkinService.submitCheckIn(
      req.anonymous_id!,
      normalizedAnswers,
      contextTags || {}
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;
    const history = await checkinService.getHistory(req.anonymous_id!, limit, offset);
    res.json(history);
  } catch (err) {
    next(err);
  }
}

export async function getQuestionSet(_req: Request, res: Response) {
  const questions = checkinService.getQuestionSet();
  res.json(questions);
}

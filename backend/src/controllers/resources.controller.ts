import { Request, Response, NextFunction } from 'express';
import * as resourcesService from '../services/resources.service';

export async function getResources(req: Request, res: Response, next: NextFunction) {
  try {
    const { tags, contentType, examMode } = req.query;
    const tagArray = tags ? (tags as string).split(',') : undefined;

    const resources = await resourcesService.getResources({
      tags: tagArray,
      contentType: contentType as string | undefined,
      examMode: examMode === 'true',
    });

    res.json(resources);
  } catch (err) {
    next(err);
  }
}

export async function getResourceById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resource = await resourcesService.getResourceById(id);
    if (!resource) {
      res.status(404).json({ error: 'Resource not found' });
      return;
    }
    res.json(resource);
  } catch (err) {
    next(err);
  }
}

export async function getResourcesByTag(req: Request, res: Response, next: NextFunction) {
  try {
    const tag = req.params.tag as string;
    const resources = await resourcesService.getResourcesByTag(tag);
    res.json(resources);
  } catch (err) {
    next(err);
  }
}

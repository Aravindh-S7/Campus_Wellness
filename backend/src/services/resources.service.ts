import { query, queryOne } from '../config/database';
import { SelfHelpResource } from '../types';

export async function getResources(filters?: {
  tags?: string[];
  contentType?: string;
  examMode?: boolean;
}): Promise<SelfHelpResource[]> {
  let sql = 'SELECT * FROM self_help_resources WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.tags && filters.tags.length > 0) {
    sql += ` AND tags ?| $${paramIndex}`;
    params.push(filters.tags);
    paramIndex++;
  }

  if (filters?.contentType) {
    sql += ` AND content_type = $${paramIndex}`;
    params.push(filters.contentType);
    paramIndex++;
  }

  if (filters?.examMode) {
    sql += ` ORDER BY (tags ? 'exam-anxiety') DESC, created_at DESC`;
  } else {
    sql += ' ORDER BY created_at DESC';
  }

  return query<SelfHelpResource>(sql, params);
}

export async function getResourceById(id: string): Promise<SelfHelpResource | null> {
  return queryOne<SelfHelpResource>('SELECT * FROM self_help_resources WHERE id = $1', [id]);
}

export async function getResourcesByTag(tag: string): Promise<SelfHelpResource[]> {
  return query<SelfHelpResource>(
    `SELECT * FROM self_help_resources WHERE tags ? $1 ORDER BY created_at DESC`,
    [tag]
  );
}

import { Pool } from "pg";
import { config } from "../config.js";

const pool = new Pool({ connectionString: config.databaseUrl });

export interface Job {
  id: string;
  tool: string;
  from_format: string;
  to_format: string;
  status: string;
  source_blob_path: string;
}

export async function getJob(jobId: string): Promise<Job | null> {
  const { rows } = await pool.query<Job>(
    "SELECT id, tool, from_format, to_format, status, source_blob_path FROM jobs WHERE id = $1",
    [jobId]
  );
  return rows[0] ?? null;
}

export async function markJobDone(jobId: string, outputBlobPath: string): Promise<void> {
  await pool.query(
    "UPDATE jobs SET status = 'done', output_blob_path = $2, updated_at = now() WHERE id = $1",
    [jobId, outputBlobPath]
  );
}

export async function markJobFailed(jobId: string, error: string): Promise<void> {
  await pool.query("UPDATE jobs SET status = 'failed', error = $2, updated_at = now() WHERE id = $1", [
    jobId,
    error,
  ]);
}

import { Job } from "./db/client.js";

export function alreadyProcessed(job: Job): boolean {
  return job.status === "done" || job.status === "failed";
}

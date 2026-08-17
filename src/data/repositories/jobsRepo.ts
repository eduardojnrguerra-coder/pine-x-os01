import type { Job } from "@/src/types";
import { queueAndTrySync } from "@/src/data/repositories/baseRepo";

export async function saveJobRepo(job: Job, cloudMode: boolean) {
  return queueAndTrySync("jobs", job, cloudMode);
}


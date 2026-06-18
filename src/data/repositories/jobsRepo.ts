import type { Job } from "@/src/types";
import {
  createLocalRecord,
  getLocalRecordById,
  listLocalRecords,
  markPendingSync,
  queueAndTrySync,
  removeLocalRecord,
  syncRecordToRemote,
  updateLocalRecord,
  type RepoContext
} from "@/src/data/repositories/baseRepo";

export function listJobsRepo(jobs: Job[] | undefined) {
  return listLocalRecords(jobs);
}

export function getJobByIdRepo(jobs: Job[] | undefined, id: string) {
  return getLocalRecordById(jobs, id);
}

export function createJobRepo(jobs: Job[] | undefined, job: Job, context: RepoContext) {
  return createLocalRecord(jobs, job, context);
}

export function updateJobRepo(jobs: Job[] | undefined, id: string, patch: Partial<Job>, context: RepoContext) {
  return updateLocalRecord(jobs, id, patch, context);
}

export function removeJobRepo(jobs: Job[] | undefined, id: string) {
  return removeLocalRecord(jobs, id);
}

export function markJobPendingSync(job: Job, context: RepoContext) {
  return markPendingSync(job, context);
}

export async function syncJobToRemote(job: Job, cloudMode: boolean) {
  return syncRecordToRemote("jobs", job, cloudMode);
}

export async function saveJobRepo(job: Job, cloudMode: boolean) {
  return queueAndTrySync("jobs", job, cloudMode);
}

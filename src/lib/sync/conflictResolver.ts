export type ConflictRecord = {
  id?: string;
  updatedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type ConflictResolution<T> = {
  record: T;
  status: "use_local" | "use_remote" | "conflict_failed";
  message: string;
};

function timestamp(value?: string) {
  if (!value) return undefined;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function chooseLatestRecord<T extends ConflictRecord>(local: T, remote: T): T {
  const localTime = timestamp(local.localUpdatedAt ?? local.updatedAt) ?? 0;
  const remoteTime = timestamp(remote.remoteUpdatedAt ?? remote.updatedAt) ?? 0;
  return localTime >= remoteTime ? local : remote;
}

export function shouldUploadLocal(local: ConflictRecord, remote?: ConflictRecord) {
  if (!remote) return true;
  const localTime = timestamp(local.localUpdatedAt ?? local.updatedAt) ?? 0;
  const remoteTime = timestamp(remote.remoteUpdatedAt ?? remote.updatedAt) ?? 0;
  return localTime > remoteTime;
}

export function resolveSyncConflict<T extends ConflictRecord>(local: T, remote?: T): ConflictResolution<T> {
  if (!remote) {
    return { record: local, status: "use_local", message: "No cloud copy found. Local record should sync." };
  }

  const localTime = timestamp(local.localUpdatedAt ?? local.updatedAt);
  const remoteTime = timestamp(remote.remoteUpdatedAt ?? remote.updatedAt);

  if (localTime === undefined || remoteTime === undefined) {
    return {
      record: local,
      status: "conflict_failed",
      message: "Could not safely compare local and cloud changes. Keeping the phone copy until this is reviewed."
    };
  }

  if (localTime >= remoteTime) {
    return { record: local, status: "use_local", message: "Phone copy is newer." };
  }

  return { record: remote, status: "use_remote", message: "Cloud copy is newer." };
}

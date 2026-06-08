export type ConflictRecord = {
  id?: string;
  updatedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export function chooseLatestRecord<T extends ConflictRecord>(local: T, remote: T): T {
  const localTime = new Date(local.localUpdatedAt ?? local.updatedAt ?? 0).getTime();
  const remoteTime = new Date(remote.remoteUpdatedAt ?? remote.updatedAt ?? 0).getTime();
  return localTime >= remoteTime ? local : remote;
}

export function shouldUploadLocal(local: ConflictRecord, remote?: ConflictRecord) {
  if (!remote) return true;
  const localTime = new Date(local.localUpdatedAt ?? local.updatedAt ?? 0).getTime();
  const remoteTime = new Date(remote.remoteUpdatedAt ?? remote.updatedAt ?? 0).getTime();
  return localTime > remoteTime;
}


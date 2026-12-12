// Serialize writes for one application in the local Express process.
const pending = new Map();

export async function withApplicationWrite(id, operation) {
  const key = String(id).toLowerCase();
  const previous = pending.get(key);
  let release;
  const current = new Promise(resolve => { release = resolve; });
  pending.set(key, current);
  try {
    await previous;
    return await operation();
  } finally {
    release();
    if (pending.get(key) === current) pending.delete(key);
  }
}

export function activeApplications(userId) {
  return { userId, deleting: { $ne: true } };
}

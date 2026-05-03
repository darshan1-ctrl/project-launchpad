import { supabase } from "@/integrations/supabase/client";

export type OfflineOp =
  | { type: "insert"; table: string; values: Record<string, unknown> }
  | { type: "update"; table: string; values: Record<string, unknown>; match: Record<string, unknown> }
  | { type: "delete"; table: string; match: Record<string, unknown> };

interface QueuedOp {
  id: string;
  op: OfflineOp;
  queuedAt: number;
}

const KEY = "offline-queue-v1";
const listeners = new Set<(size: number) => void>();

function read(): QueuedOp[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(q: QueuedOp[]) {
  localStorage.setItem(KEY, JSON.stringify(q));
  listeners.forEach((l) => l(q.length));
}

export function queueSize() {
  return read().length;
}

export function subscribeQueue(cb: (size: number) => void) {
  listeners.add(cb);
  cb(read().length);
  return () => listeners.delete(cb);
}

export function enqueue(op: OfflineOp) {
  const q = read();
  q.push({ id: crypto.randomUUID(), op, queuedAt: Date.now() });
  write(q);
}

async function applyOp(op: OfflineOp): Promise<boolean> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = supabase.from(op.table as any);
  if (op.type === "insert") {
    const { error } = await table.insert(op.values);
    return !error;
  }
  if (op.type === "update") {
    let q = table.update(op.values);
    Object.entries(op.match).forEach(([k, v]) => { q = q.eq(k, v as never); });
    const { error } = await q;
    return !error;
  }
  if (op.type === "delete") {
    let q = table.delete();
    Object.entries(op.match).forEach(([k, v]) => { q = q.eq(k, v as never); });
    const { error } = await q;
    return !error;
  }
  return false;
}

let flushing = false;
export async function flushQueue() {
  if (flushing || !navigator.onLine) return;
  flushing = true;
  try {
    let q = read();
    const remaining: QueuedOp[] = [];
    for (const item of q) {
      const ok = await applyOp(item.op);
      if (!ok) remaining.push(item);
    }
    write(remaining);
    q = remaining;
  } finally {
    flushing = false;
  }
}

export function initOfflineSync() {
  window.addEventListener("online", () => { void flushQueue(); });
  // Attempt periodic flush
  setInterval(() => { void flushQueue(); }, 30_000);
  // Initial flush
  if (navigator.onLine) void flushQueue();
}

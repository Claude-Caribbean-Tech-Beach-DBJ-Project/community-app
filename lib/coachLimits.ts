// Best-effort usage limits for the coach, kept in the server's memory.
// They reset when Vercel restarts the server, so the real hard cap is the
// spend limit on the Anthropic workspace (see docs/ai-guide.md).

const PER_DEVICE_PER_HOUR = 30;
const day = () => new Date().toISOString().slice(0, 10);

let today = day();
let usedToday = 0;
const perDevice = new Map<string, { hour: number; count: number }>();

export function dailyLimit(): number {
  const n = Number(process.env.AI_DAILY_LIMIT);
  return Number.isFinite(n) && n > 0 ? n : 500;
}

/** Count one coach request. Returns false if a limit is reached (nothing is counted then). */
export function takeCoachRequest(deviceKey: string): boolean {
  if (day() !== today) {
    today = day();
    usedToday = 0;
    perDevice.clear();
  }
  if (usedToday >= dailyLimit()) return false;

  const hour = Math.floor(Date.now() / 3_600_000);
  const d = perDevice.get(deviceKey);
  const count = d && d.hour === hour ? d.count : 0;
  if (count >= PER_DEVICE_PER_HOUR) return false;

  perDevice.set(deviceKey, { hour, count: count + 1 });
  usedToday++;
  return true;
}

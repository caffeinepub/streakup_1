export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

export function getLast30Days(): string[] {
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

export function getDayLabel(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short" }).charAt(0);
}

export function calculateStreak(completions: string[]): number {
  if (!completions.length) return 0;
  const sorted = [...completions].sort().reverse();
  const today = getTodayString();
  let streak = 0;
  let current = today;

  for (const date of sorted) {
    if (date === current) {
      streak++;
      const d = new Date(`${current}T00:00:00`);
      d.setDate(d.getDate() - 1);
      current = d.toISOString().split("T")[0];
    } else if (date < current) {
      break;
    }
  }
  return streak;
}

export function calculateBestStreak(completions: string[]): number {
  if (!completions.length) return 0;
  const sorted = [...completions].sort();
  let best = 0;
  let current = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00`);
    const curr = new Date(`${sorted[i]}T00:00:00`);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      current++;
    } else {
      best = Math.max(best, current);
      current = 1;
    }
  }
  return Math.max(best, current);
}

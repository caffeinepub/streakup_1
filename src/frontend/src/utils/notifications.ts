const REMINDER_KEY = "streakup_reminder_time";
const REMINDER_ENABLED_KEY = "streakup_reminder_enabled";

export function getReminderTime(): string {
  return localStorage.getItem(REMINDER_KEY) || "08:00";
}

export function setReminderTime(time: string): void {
  localStorage.setItem(REMINDER_KEY, time);
}

export function isReminderEnabled(): boolean {
  return localStorage.getItem(REMINDER_ENABLED_KEY) === "true";
}

export function setReminderEnabled(enabled: boolean): void {
  localStorage.setItem(REMINDER_ENABLED_KEY, String(enabled));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function scheduleReminder(time: string): void {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const [hours, minutes] = time.split(":").map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(hours, minutes, 0, 0);

  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  const msUntil = target.getTime() - now.getTime();

  setTimeout(() => {
    new Notification("StreakUp Reminder 🔥", {
      body: "Time to check in on your habits! Keep your streak going.",
      icon: "/favicon.ico",
    });
    // Reschedule for next day
    scheduleReminder(time);
  }, msUntil);
}

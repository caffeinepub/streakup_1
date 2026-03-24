import { Bell, BellOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateHabit } from "../hooks/useQueries";
import {
  getReminderTime,
  isReminderEnabled,
  requestNotificationPermission,
  scheduleReminder,
  setReminderEnabled,
  setReminderTime,
} from "../utils/notifications";

const EMOJI_OPTIONS = [
  "💪",
  "🏃",
  "📚",
  "💧",
  "🧘",
  "🥗",
  "😴",
  "🎯",
  "✍️",
  "🎨",
  "🎵",
  "🌿",
];
const COLOR_OPTIONS = [
  "#55C7BC",
  "#F4A261",
  "#E76F51",
  "#A8DADC",
  "#84C7AE",
  "#C77DFF",
];

export function AddHabit({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("💪");
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [reminderTime, setReminderTimeState] = useState(getReminderTime());
  const [remindersOn, setRemindersOn] = useState(isReminderEnabled());
  const createHabit = useCreateHabit();

  async function handleToggleReminder() {
    if (!remindersOn) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        toast.error("Please allow notifications in your browser settings");
        return;
      }
      setRemindersOn(true);
      setReminderEnabled(true);
      scheduleReminder(reminderTime);
      toast.success("Daily reminder set!");
    } else {
      setRemindersOn(false);
      setReminderEnabled(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a habit name");
      return;
    }
    try {
      await createHabit.mutateAsync({ name: name.trim(), color, icon });
      if (remindersOn) {
        setReminderTime(reminderTime);
        scheduleReminder(reminderTime);
      }
      toast.success("Habit created! 🎉");
      setName("");
      setIcon("💪");
      setColor(COLOR_OPTIONS[0]);
      onSuccess();
    } catch {
      toast.error("Failed to create habit");
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-8 pb-4">
        <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
          New Habit
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Build a habit you&apos;ll love
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col gap-5"
      >
        {/* Habit Name */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <label
            className="block text-sm font-semibold text-foreground mb-2"
            htmlFor="habit-name"
          >
            Habit Name
          </label>
          <input
            id="habit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Morning run, Read 10 pages..."
            className="w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            data-ocid="add_habit.input"
            autoComplete="off"
          />
        </motion.div>

        {/* Icon Picker */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <fieldset className="border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-foreground mb-2">
              Choose Icon
            </legend>
            <div className="grid grid-cols-6 gap-2">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setIcon(emoji)}
                  className={`h-11 rounded-xl text-xl flex items-center justify-center transition-all ${
                    icon === emoji
                      ? "bg-primary/20 ring-2 ring-primary"
                      : "bg-card border border-border hover:bg-accent"
                  }`}
                  data-ocid="add_habit.toggle"
                  aria-label={emoji}
                  aria-pressed={icon === emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </fieldset>
        </motion.div>

        {/* Color Picker */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <fieldset className="border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-foreground mb-2">
              Choose Color
            </legend>
            <div className="flex gap-3">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-full transition-transform ${
                    color === c
                      ? "scale-110 ring-2 ring-offset-2 ring-offset-background"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: c }}
                  data-ocid="add_habit.radio"
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                />
              ))}
            </div>
          </fieldset>
        </motion.div>

        {/* Reminder */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {remindersOn ? (
                  <Bell className="h-4 w-4 text-primary" />
                ) : (
                  <BellOff className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-sm font-semibold text-foreground">
                  Daily Reminder
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleReminder}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  remindersOn ? "bg-primary" : "bg-muted"
                }`}
                data-ocid="add_habit.switch"
                role="switch"
                aria-checked={remindersOn}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    remindersOn ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <label htmlFor="reminder-time" className="sr-only">
              Reminder time
            </label>
            <input
              id="reminder-time"
              type="time"
              value={reminderTime}
              onChange={(e) => {
                setReminderTimeState(e.target.value);
                setReminderTime(e.target.value);
              }}
              disabled={!remindersOn}
              className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-40 transition-opacity"
              data-ocid="add_habit.select"
            />
          </div>
        </motion.div>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-auto"
        >
          <button
            type="submit"
            disabled={createHabit.isPending || !name.trim()}
            className="w-full bg-primary text-primary-foreground py-3.5 rounded-full font-bold text-sm tracking-wide shadow-teal transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            data-ocid="add_habit.submit_button"
          >
            {createHabit.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {createHabit.isPending ? "Creating..." : "CREATE HABIT"}
          </button>
        </motion.div>
      </form>
    </div>
  );
}

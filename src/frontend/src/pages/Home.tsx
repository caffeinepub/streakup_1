import { useQuery } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Habit } from "../backend";
import { ProgressRing } from "../components/ProgressRing";
import { useActor } from "../hooks/useActor";
import {
  useCompletionsForDate,
  useDeleteHabit,
  useHabits,
  useToggleCompletion,
} from "../hooks/useQueries";
import {
  calculateStreak,
  formatDisplayDate,
  getTodayString,
} from "../utils/dateUtils";

const today = getTodayString();

function HabitStreakDisplay({ habit }: { habit: Habit }) {
  const { actor, isFetching } = useActor();
  const { data: completions = [] } = useQuery<string[]>({
    queryKey: ["completions", habit.id],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletions(habit.id);
    },
    enabled: !!actor && !isFetching,
  });
  const streak = calculateStreak(completions);
  return (
    <span className="flex items-center gap-1 text-sm text-muted-foreground">
      <span>🔥</span>
      <span className="font-semibold text-foreground">{streak}</span>
      <span>day streak</span>
    </span>
  );
}

export function Home({ onAddHabit }: { onAddHabit: () => void }) {
  const { data: habits = [], isLoading } = useHabits();
  const { data: todayCompletions = [], isLoading: loadingCompletions } =
    useCompletionsForDate(today);
  const toggleCompletion = useToggleCompletion();
  const deleteHabit = useDeleteHabit();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const doneCount = habits.filter((h) =>
    todayCompletions.includes(h.id),
  ).length;

  async function handleToggle(habitId: string) {
    try {
      await toggleCompletion.mutateAsync({ habitId, date: today });
    } catch {
      toast.error("Failed to update habit");
    }
  }

  async function handleDelete(habitId: string) {
    setDeletingId(habitId);
    try {
      await deleteHabit.mutateAsync(habitId);
      toast.success("Habit removed");
    } catch {
      toast.error("Failed to delete habit");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-8 pb-4">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
            StreakUp
          </h1>
          <span className="text-xs text-muted-foreground bg-accent px-2.5 py-1 rounded-full">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDisplayDate(new Date())}
        </p>
      </div>

      {/* Progress Ring Card */}
      {isLoading || loadingCompletions ? (
        <div className="mx-5 mb-4 bg-card rounded-2xl p-5 shadow-card flex items-center justify-center h-24">
          <Loader2
            className="h-5 w-5 animate-spin text-primary"
            data-ocid="home.loading_state"
          />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mb-4 bg-card rounded-2xl p-5 shadow-card flex items-center gap-5"
        >
          <ProgressRing done={doneCount} total={habits.length} />
          <div>
            <p className="text-sm text-muted-foreground mb-0.5">
              Today&apos;s Progress
            </p>
            <p className="text-2xl font-bold text-foreground">
              {doneCount}
              <span className="text-muted-foreground text-lg font-normal">
                /{habits.length}
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {habits.length === 0
                ? "Add your first habit!"
                : doneCount === habits.length
                  ? "All done! 🎉"
                  : `${habits.length - doneCount} remaining`}
            </p>
          </div>
        </motion.div>
      )}

      {/* Habits List */}
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Today&apos;s Habits
          </h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-muted rounded-2xl animate-pulse"
                data-ocid={`home.item.${i}`}
              />
            ))}
          </div>
        ) : habits.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="home.empty_state"
          >
            <div className="text-5xl mb-4">🌱</div>
            <p className="font-semibold text-foreground mb-1">No habits yet</p>
            <p className="text-sm text-muted-foreground mb-5">
              Start building great habits today!
            </p>
            <button
              type="button"
              onClick={onAddHabit}
              className="bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-semibold shadow-teal transition-transform active:scale-95"
              data-ocid="home.primary_button"
            >
              Add Your First Habit
            </button>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="flex flex-col gap-3" data-ocid="home.list">
              {habits.map((habit, index) => {
                const isCompleted = todayCompletions.includes(habit.id);
                const isDeleting = deletingId === habit.id;
                return (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`bg-card rounded-2xl p-4 shadow-card border flex items-center gap-3 transition-all ${
                      isCompleted ? "opacity-70" : ""
                    }`}
                    data-ocid={`home.item.${index + 1}`}
                  >
                    {/* Color accent bar */}
                    <div
                      className="w-1 h-10 rounded-full flex-shrink-0"
                      style={{ backgroundColor: habit.color }}
                    />
                    {/* Icon */}
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ backgroundColor: `${habit.color}22` }}
                    >
                      {habit.icon}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-semibold text-foreground truncate ${
                          isCompleted
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {habit.name}
                      </p>
                      <HabitStreakDisplay habit={habit} />
                    </div>
                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleDelete(habit.id)}
                      disabled={isDeleting}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0"
                      data-ocid={`home.delete_button.${index + 1}`}
                      aria-label="Delete habit"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={() => handleToggle(habit.id)}
                      disabled={toggleCompletion.isPending}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                        isCompleted
                          ? "bg-primary border-primary"
                          : "border-border hover:border-primary"
                      }`}
                      data-ocid={`home.checkbox.${index + 1}`}
                      aria-label={
                        isCompleted ? "Mark incomplete" : "Mark complete"
                      }
                    >
                      {isCompleted && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          role="img"
                          aria-label="Completed"
                        >
                          <path
                            d="M2 7l3.5 3.5L12 4"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

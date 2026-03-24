import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import type { Habit } from "../backend";
import { useActor } from "../hooks/useActor";
import { useHabits } from "../hooks/useQueries";
import {
  calculateBestStreak,
  calculateStreak,
  getDayLabel,
  getLast7Days,
  getLast30Days,
} from "../utils/dateUtils";

function HabitProgressRow({ habit, index }: { habit: Habit; index: number }) {
  const { actor, isFetching } = useActor();
  const { data: completions = [], isLoading } = useQuery<string[]>({
    queryKey: ["completions", habit.id],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletions(habit.id);
    },
    enabled: !!actor && !isFetching,
  });

  const streak = calculateStreak(completions);
  const best = calculateBestStreak(completions);
  const last30 = getLast30Days();
  const completionRate =
    last30.length > 0
      ? Math.round(
          (last30.filter((d) => completions.includes(d)).length /
            last30.length) *
            100,
        )
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-card rounded-2xl p-4 shadow-card border flex items-center gap-3"
      data-ocid={`progress.item.${index + 1}`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ backgroundColor: `${habit.color}22` }}
      >
        {habit.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-foreground truncate text-sm">
          {habit.name}
        </p>
        {isLoading ? (
          <div className="h-3 bg-muted rounded animate-pulse w-20 mt-1" />
        ) : (
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs text-muted-foreground">
              🔥 {streak} streak
            </span>
            <span className="text-xs text-muted-foreground">Best: {best}</span>
          </div>
        )}
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-lg font-bold text-primary">{completionRate}%</div>
        <div className="text-xs text-muted-foreground">30-day</div>
      </div>
    </motion.div>
  );
}

function WeeklyChart() {
  const { actor, isFetching } = useActor();
  const { data: habits = [] } = useHabits();
  const last7 = getLast7Days();

  const dayQueries = useQuery({
    queryKey: ["weekly-completions"],
    queryFn: async () => {
      if (!actor || habits.length === 0) return {};
      const results: Record<string, number> = {};
      await Promise.all(
        last7.map(async (date) => {
          const completions = await actor.getCompletionsForDate(date);
          results[date] = completions.length;
        }),
      );
      return results;
    },
    enabled: !!actor && !isFetching && habits.length > 0,
  });

  const dayData = dayQueries.data || {};
  const maxVal = Math.max(...last7.map((d) => dayData[d] || 0), 1);

  return (
    <div className="bg-card rounded-2xl p-4 shadow-card border mb-4">
      <h3 className="text-sm font-semibold text-foreground mb-4">
        Weekly Completions
      </h3>
      <div className="flex items-end gap-2 h-24">
        {last7.map((date, i) => {
          const val = dayData[date] || 0;
          const heightPct = maxVal > 0 ? (val / maxVal) * 100 : 0;
          return (
            <div key={date} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                style={{ height: `${Math.max(heightPct, 6)}%`, originY: 1 }}
                className="w-full bg-primary rounded-t-sm rounded-b-none"
              />
              <span className="text-xs text-muted-foreground">
                {getDayLabel(date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Progress() {
  const { data: habits = [], isLoading } = useHabits();
  const { actor, isFetching } = useActor();
  const today = new Date().toISOString().split("T")[0];

  const { data: todayCompletions = [] } = useQuery<string[]>({
    queryKey: ["completions-date", today],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletionsForDate(today);
    },
    enabled: !!actor && !isFetching,
  });

  const todayRate =
    habits.length > 0
      ? Math.round((todayCompletions.length / habits.length) * 100)
      : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-8 pb-4">
        <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
          Progress
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your journey so far
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-8 flex flex-col gap-4">
        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-3 gap-3"
          data-ocid="progress.card"
        >
          <div className="bg-card border rounded-2xl p-3 shadow-card text-center">
            <div className="text-2xl font-bold text-primary">
              {habits.length}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">Habits</div>
          </div>
          <div className="bg-card border rounded-2xl p-3 shadow-card text-center">
            <div className="text-2xl font-bold text-primary">
              {todayCompletions.length}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Done Today
            </div>
          </div>
          <div className="bg-card border rounded-2xl p-3 shadow-card text-center">
            <div className="text-2xl font-bold text-primary">{todayRate}%</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Today&apos;s Rate
            </div>
          </div>
        </motion.div>

        {/* Weekly Chart */}
        <WeeklyChart />

        {/* Habit breakdown */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Habit Details
          </h2>
          {isLoading ? (
            <div
              className="flex items-center justify-center py-8"
              data-ocid="progress.loading_state"
            >
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : habits.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="progress.empty_state"
            >
              <div className="text-4xl mb-3">📊</div>
              <p className="text-sm">Add habits to see your progress</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3" data-ocid="progress.list">
              {habits.map((habit, i) => (
                <HabitProgressRow key={habit.id} habit={habit} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

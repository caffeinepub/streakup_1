import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Habit } from "../backend";
import { useActor } from "./useActor";

export function useHabits() {
  const { actor, isFetching } = useActor();
  return useQuery<Habit[]>({
    queryKey: ["habits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHabits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompletions(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["completions", habitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletions(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

export function useCompletionsForDate(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["completions-date", date],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletionsForDate(date);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      color,
      icon,
    }: {
      name: string;
      color: string;
      icon: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createHabit(name, color, icon);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
    },
  });
}

export function useDeleteHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (habitId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteHabit(habitId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      queryClient.invalidateQueries({ queryKey: ["completions"] });
    },
  });
}

export function useToggleCompletion() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      habitId,
      date,
    }: {
      habitId: string;
      date: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleCompletion(habitId, date);
    },
    onSuccess: (_data, { date }) => {
      queryClient.invalidateQueries({ queryKey: ["completions"] });
      queryClient.invalidateQueries({ queryKey: ["completions-date", date] });
    },
  });
}

export function useHabitCompletionStats(habitId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["habit-stats", habitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletions(habitId);
    },
    enabled: !!actor && !isFetching && !!habitId,
  });
}

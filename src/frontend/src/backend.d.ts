import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Habit {
    id: string;
    ownerId: Principal;
    icon: string;
    name: string;
    createdAt: bigint;
    color: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createHabit(name: string, color: string, icon: string): Promise<string>;
    deleteHabit(habitId: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletions(habitId: string): Promise<Array<string>>;
    getCompletionsForDate(date: string): Promise<Array<string>>;
    getHabit(habitId: string): Promise<Habit>;
    getHabits(): Promise<Array<Habit>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleCompletion(habitId: string, date: string): Promise<boolean>;
    updateHabit(habit: Habit): Promise<void>;
}

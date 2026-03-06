import { db } from './db';
import type { UserProfile, Workout, NutritionLog, BodyStat, AiMemory } from './db';

// ── User Profile ─────────────────────────────────────────────

export async function getUserProfile(): Promise<UserProfile | undefined> {
    return db.userProfile.toCollection().first();
}

export async function saveUserProfile(profile: Omit<UserProfile, 'id'>): Promise<void> {
    const existing = await getUserProfile();
    if (existing?.id) {
        await db.userProfile.update(existing.id, profile);
    } else {
        await db.userProfile.add(profile);
    }
}

// ── Workouts ─────────────────────────────────────────────────

export async function addWorkout(workout: Omit<Workout, 'id'>): Promise<number> {
    return (await db.workouts.add(workout as Workout)) as number;
}

export async function getWorkouts(limit?: number): Promise<Workout[]> {
    const query = db.workouts.orderBy('date').reverse();
    return limit ? query.limit(limit).toArray() : query.toArray();
}

export async function getWorkoutsByDateRange(startDate: string, endDate: string): Promise<Workout[]> {
    return db.workouts
        .where('date')
        .between(startDate, endDate, true, true)
        .reverse()
        .toArray();
}

export async function deleteWorkout(id: number): Promise<void> {
    await db.workouts.delete(id);
}

// ── Nutrition ────────────────────────────────────────────────

export async function addNutritionLog(log: Omit<NutritionLog, 'id'>): Promise<number> {
    return (await db.nutritionLogs.add(log as NutritionLog)) as number;
}

export async function getNutritionLogsByDate(date: string): Promise<NutritionLog[]> {
    return db.nutritionLogs.where('date').equals(date).toArray();
}

export async function getNutritionLogsByDateRange(startDate: string, endDate: string): Promise<NutritionLog[]> {
    return db.nutritionLogs
        .where('date')
        .between(startDate, endDate, true, true)
        .toArray();
}

export async function deleteNutritionLog(id: number): Promise<void> {
    await db.nutritionLogs.delete(id);
}

// ── Body Stats ───────────────────────────────────────────────

export async function addBodyStat(stat: Omit<BodyStat, 'id'>): Promise<number> {
    return (await db.bodyStats.add(stat as BodyStat)) as number;
}

export async function getBodyStats(limit?: number): Promise<BodyStat[]> {
    const query = db.bodyStats.orderBy('date').reverse();
    return limit ? query.limit(limit).toArray() : query.toArray();
}

export async function deleteBodyStat(id: number): Promise<void> {
    await db.bodyStats.delete(id);
}

// ── AI Memory ────────────────────────────────────────────────

export async function getAiMemory(): Promise<Record<string, string>> {
    const entries = await db.aiMemory.toArray();
    const memory: Record<string, string> = {};
    entries.forEach((e) => {
        memory[e.key] = e.value;
    });
    return memory;
}

export async function setAiMemoryEntry(key: string, value: string): Promise<void> {
    const existing = await db.aiMemory.where('key').equals(key).first();
    if (existing?.id) {
        await db.aiMemory.update(existing.id, { value });
    } else {
        await db.aiMemory.add({ key, value } as AiMemory);
    }
}

// ── Helpers ──────────────────────────────────────────────────

export function todayString(): string {
    return new Date().toISOString().split('T')[0];
}

export function dateNDaysAgo(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
}

import Dexie, { type EntityTable } from 'dexie';

// ── Data Models ──────────────────────────────────────────────

export interface UserProfile {
    id?: number;
    goal: string;
    currentWeight: number;
    targetWeight: number;
    trainingDays: number;
    experienceLevel: string;
    height: number;
    age: number;
}

export interface WorkoutSet {
    weight: number;
    reps: number;
}

export interface WorkoutExercise {
    name: string;
    sets: WorkoutSet[];
}

export interface Workout {
    id?: number;
    date: string;
    type: string;
    exercises: WorkoutExercise[];
    notes?: string;
    duration?: number; // minutes
}

export interface NutritionLog {
    id?: number;
    date: string;
    food: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
}

export interface BodyStat {
    id?: number;
    date: string;
    weight: number;
    bodyFat?: number;
    waist?: number;
    chest?: number;
    arms?: number;
    legs?: number;
}

export interface AiMemory {
    id?: number;
    key: string;
    value: string;
}

export interface Setting {
    id?: number;
    key: string;
    value: string;
}

// ── Database ─────────────────────────────────────────────────

class GymCoachDB extends Dexie {
    userProfile!: EntityTable<UserProfile, 'id'>;
    workouts!: EntityTable<Workout, 'id'>;
    nutritionLogs!: EntityTable<NutritionLog, 'id'>;
    bodyStats!: EntityTable<BodyStat, 'id'>;
    aiMemory!: EntityTable<AiMemory, 'id'>;
    settings!: EntityTable<Setting, 'id'>;

    constructor() {
        super('GymCoachDB');
        this.version(1).stores({
            userProfile: '++id',
            workouts: '++id, date, type',
            nutritionLogs: '++id, date',
            bodyStats: '++id, date',
            aiMemory: '++id, key',
            settings: '++id, key',
        });
    }
}

export const db = new GymCoachDB();

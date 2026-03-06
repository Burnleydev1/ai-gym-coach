'use client';

import { useEffect, useState } from 'react';
import { addWorkout, getWorkouts, deleteWorkout, todayString } from '@/lib/storage';
import type { Workout, WorkoutExercise } from '@/lib/db';
import ExerciseInput from '@/components/ExerciseInput';
import WorkoutCard from '@/components/WorkoutCard';
import { Play, Square, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function WorkoutsPage() {
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [isActive, setIsActive] = useState(false);
    const [workoutType, setWorkoutType] = useState('push');
    const [currentExercises, setCurrentExercises] = useState<WorkoutExercise[]>([]);
    const [showHistory, setShowHistory] = useState(true);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWorkouts();
    }, []);

    async function loadWorkouts() {
        const data = await getWorkouts(20);
        setWorkouts(data);
        setLoading(false);
    }

    const startWorkout = () => {
        setIsActive(true);
        setCurrentExercises([]);
    };

    const addExercise = (exercise: WorkoutExercise) => {
        setCurrentExercises([...currentExercises, exercise]);
    };

    const removeExercise = (index: number) => {
        setCurrentExercises(currentExercises.filter((_, i) => i !== index));
    };

    const saveWorkout = async () => {
        if (currentExercises.length === 0) return;
        await addWorkout({
            date: todayString(),
            type: workoutType,
            exercises: currentExercises,
        });
        setIsActive(false);
        setCurrentExercises([]);
        loadWorkouts();
    };

    const handleDelete = async (id: number) => {
        await deleteWorkout(id);
        loadWorkouts();
    };

    if (loading) {
        return (
            <div className="page-container flex h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="page-container animate-in">
            <div className="mb-6 pt-2">
                <h1 className="text-2xl font-bold text-white">Workouts</h1>
                <p className="text-sm text-gray-500">Log your training sessions</p>
            </div>

            {/* Active Workout */}
            {!isActive ? (
                <button
                    onClick={startWorkout}
                    className="glow-pulse mb-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-bold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
                >
                    <Play className="h-5 w-5" />
                    Start Workout
                </button>
            ) : (
                <div className="mb-6 space-y-4">
                    {/* Workout type selector */}
                    <div className="flex gap-2">
                        {['push', 'pull', 'legs', 'upper', 'lower', 'full'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setWorkoutType(type)}
                                className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${workoutType === type
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white/[0.05] text-gray-400 hover:bg-white/[0.1]'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    {/* Exercise Input */}
                    <ExerciseInput onAdd={addExercise} />

                    {/* Current exercises list */}
                    {currentExercises.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Exercises ({currentExercises.length})
                            </h3>
                            {currentExercises.map((ex, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-white">{ex.name}</p>
                                        <p className="text-xs text-gray-500">
                                            {ex.sets.map((s) => `${s.weight}kg×${s.reps}`).join(', ')}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => removeExercise(i)}
                                        className="rounded-lg p-2 text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                setIsActive(false);
                                setCurrentExercises([]);
                            }}
                            className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-white/[0.1]"
                        >
                            <Square className="h-4 w-4" />
                            Cancel
                        </button>
                        <button
                            onClick={saveWorkout}
                            disabled={currentExercises.length === 0}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
                        >
                            Save Workout
                        </button>
                    </div>
                </div>
            )}

            {/* Workout History */}
            <div>
                <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="mb-3 flex w-full items-center justify-between text-sm font-semibold text-gray-400"
                >
                    <span>History ({workouts.length})</span>
                    {showHistory ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                {showHistory && (
                    <div className="space-y-3">
                        {workouts.length === 0 ? (
                            <p className="text-center text-sm text-gray-600 py-8">No workouts logged yet</p>
                        ) : (
                            workouts.map((w) => (
                                <div key={w.id} className="relative">
                                    <WorkoutCard workout={w} />
                                    <button
                                        onClick={() => w.id && handleDelete(w.id)}
                                        className="absolute right-3 top-3 rounded-lg p-1.5 text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

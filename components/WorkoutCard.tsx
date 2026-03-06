'use client';

import type { Workout } from '@/lib/db';
import { Dumbbell, ChevronRight } from 'lucide-react';

interface WorkoutCardProps {
    workout: Workout;
    onClick?: () => void;
}

export default function WorkoutCard({ workout, onClick }: WorkoutCardProps) {
    const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const totalVolume = workout.exercises.reduce(
        (sum, ex) => sum + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
        0
    );

    return (
        <button
            onClick={onClick}
            className="w-full rounded-2xl border border-white/5 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-4 text-left transition-all duration-200 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5 active:scale-[0.98]"
        >
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20">
                        <Dumbbell className="h-5 w-5 text-indigo-400" />
                    </div>
                    <div>
                        <p className="font-semibold text-white capitalize">{workout.type || 'Workout'}</p>
                        <p className="text-xs text-gray-400">{workout.date}</p>
                    </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-600" />
            </div>

            <div className="mt-3 flex gap-4 text-xs text-gray-400">
                <span>{workout.exercises.length} exercises</span>
                <span>{totalSets} sets</span>
                <span>{totalVolume.toLocaleString()} kg vol</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
                {workout.exercises.slice(0, 4).map((ex, i) => (
                    <span
                        key={i}
                        className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-gray-400"
                    >
                        {ex.name}
                    </span>
                ))}
                {workout.exercises.length > 4 && (
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-gray-400">
                        +{workout.exercises.length - 4} more
                    </span>
                )}
            </div>
        </button>
    );
}

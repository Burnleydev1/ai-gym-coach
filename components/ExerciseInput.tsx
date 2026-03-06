'use client';

import { useState } from 'react';
import type { WorkoutExercise, WorkoutSet } from '@/lib/db';
import exercises from '@/data/exercises.json';
import { Plus, X, Search } from 'lucide-react';

interface ExerciseInputProps {
    onAdd: (exercise: WorkoutExercise) => void;
}

export default function ExerciseInput({ onAdd }: ExerciseInputProps) {
    const [search, setSearch] = useState('');
    const [selectedExercise, setSelectedExercise] = useState('');
    const [sets, setSets] = useState<WorkoutSet[]>([{ weight: 0, reps: 0 }]);
    const [showSearch, setShowSearch] = useState(false);

    const filtered = exercises.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase())
    );

    const addSet = () => {
        const lastSet = sets[sets.length - 1];
        setSets([...sets, { weight: lastSet?.weight || 0, reps: lastSet?.reps || 0 }]);
    };

    const removeSet = (index: number) => {
        if (sets.length > 1) {
            setSets(sets.filter((_, i) => i !== index));
        }
    };

    const updateSet = (index: number, field: keyof WorkoutSet, value: number) => {
        const newSets = [...sets];
        newSets[index] = { ...newSets[index], [field]: value };
        setSets(newSets);
    };

    const handleAdd = () => {
        if (!selectedExercise || sets.every((s) => s.weight === 0 && s.reps === 0)) return;
        onAdd({ name: selectedExercise, sets: sets.filter((s) => s.reps > 0) });
        setSelectedExercise('');
        setSets([{ weight: 0, reps: 0 }]);
        setSearch('');
    };

    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
            {/* Exercise selector */}
            <div className="relative">
                <div
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm"
                    onClick={() => setShowSearch(!showSearch)}
                >
                    <Search className="h-4 w-4 text-gray-500" />
                    <span className={selectedExercise ? 'text-white' : 'text-gray-500'}>
                        {selectedExercise || 'Select exercise...'}
                    </span>
                </div>

                {showSearch && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-xl border border-white/10 bg-[#14141f] shadow-2xl">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search exercises..."
                            className="w-full border-b border-white/5 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600"
                            autoFocus
                        />
                        {filtered.map((ex) => (
                            <button
                                key={ex.name}
                                onClick={() => {
                                    setSelectedExercise(ex.name);
                                    setShowSearch(false);
                                    setSearch('');
                                }}
                                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-gray-300 transition hover:bg-white/5"
                            >
                                <span>{ex.name}</span>
                                <span className="text-[10px] uppercase text-gray-600">{ex.muscleGroup}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Sets */}
            {selectedExercise && (
                <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500 px-1">
                        <span className="w-8 text-center">Set</span>
                        <span className="flex-1 text-center">Weight (kg)</span>
                        <span className="flex-1 text-center">Reps</span>
                        <span className="w-8" />
                    </div>

                    {sets.map((set, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <span className="w-8 text-center text-xs font-bold text-gray-500">{i + 1}</span>
                            <input
                                type="number"
                                value={set.weight || ''}
                                onChange={(e) => updateSet(i, 'weight', parseFloat(e.target.value) || 0)}
                                placeholder="0"
                                className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-center text-sm text-white outline-none transition focus:border-indigo-500/50"
                            />
                            <input
                                type="number"
                                value={set.reps || ''}
                                onChange={(e) => updateSet(i, 'reps', parseInt(e.target.value) || 0)}
                                placeholder="0"
                                className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-center text-sm text-white outline-none transition focus:border-indigo-500/50"
                            />
                            <button
                                onClick={() => removeSet(i)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}

                    <div className="flex gap-2 pt-2">
                        <button
                            onClick={addSet}
                            className="flex items-center gap-1.5 rounded-xl bg-white/[0.05] px-4 py-2 text-xs font-medium text-gray-400 transition hover:bg-white/[0.08] hover:text-white"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add Set
                        </button>
                        <button
                            onClick={handleAdd}
                            className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
                        >
                            Add Exercise
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

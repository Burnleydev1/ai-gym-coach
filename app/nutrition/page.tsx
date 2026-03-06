'use client';

import { useEffect, useState } from 'react';
import { addNutritionLog, getNutritionLogsByDate, deleteNutritionLog, todayString } from '@/lib/storage';
import type { NutritionLog } from '@/lib/db';
import { Plus, Trash2, Flame, Beef, Wheat, Droplets } from 'lucide-react';

export default function NutritionPage() {
    const [logs, setLogs] = useState<NutritionLog[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form state
    const [food, setFood] = useState('');
    const [calories, setCalories] = useState('');
    const [protein, setProtein] = useState('');
    const [carbs, setCarbs] = useState('');
    const [fats, setFats] = useState('');

    const today = todayString();

    useEffect(() => {
        loadLogs();
    }, []);

    async function loadLogs() {
        const data = await getNutritionLogsByDate(today);
        setLogs(data);
        setLoading(false);
    }

    const handleAdd = async () => {
        if (!food || !calories) return;
        await addNutritionLog({
            date: today,
            food,
            calories: parseFloat(calories) || 0,
            protein: parseFloat(protein) || 0,
            carbs: parseFloat(carbs) || 0,
            fats: parseFloat(fats) || 0,
        });
        setFood('');
        setCalories('');
        setProtein('');
        setCarbs('');
        setFats('');
        setShowForm(false);
        loadLogs();
    };

    const handleDelete = async (id: number) => {
        await deleteNutritionLog(id);
        loadLogs();
    };

    // Today's totals
    const totals = logs.reduce(
        (acc, log) => ({
            calories: acc.calories + log.calories,
            protein: acc.protein + log.protein,
            carbs: acc.carbs + log.carbs,
            fats: acc.fats + log.fats,
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );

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
                <h1 className="text-2xl font-bold text-white">Nutrition</h1>
                <p className="text-sm text-gray-500">Track your daily intake</p>
            </div>

            {/* Today's Macros Summary */}
            <div className="mb-6 rounded-2xl border border-white/5 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Today&apos;s Totals</h2>
                    <span className="text-xs text-gray-600">{today}</span>
                </div>

                {/* Calorie circle */}
                <div className="mb-4 flex items-center justify-center">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                        <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                            <circle
                                cx="50"
                                cy="50"
                                r="42"
                                fill="none"
                                stroke="#818cf8"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={`${Math.min((totals.calories / 2500) * 264, 264)} 264`}
                            />
                        </svg>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-white">{totals.calories}</p>
                            <p className="text-[10px] text-gray-500">kcal</p>
                        </div>
                    </div>
                </div>

                {/* Macro bars */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                        <div className="mb-1 flex items-center justify-center gap-1">
                            <Beef className="h-3 w-3 text-red-400" />
                            <span className="text-[10px] text-gray-500">Protein</span>
                        </div>
                        <p className="text-lg font-bold text-white">{totals.protein}g</p>
                        <div className="mt-1 h-1 rounded-full bg-white/5">
                            <div
                                className="h-full rounded-full bg-red-400 transition-all"
                                style={{ width: `${Math.min((totals.protein / 150) * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    <div className="text-center">
                        <div className="mb-1 flex items-center justify-center gap-1">
                            <Wheat className="h-3 w-3 text-amber-400" />
                            <span className="text-[10px] text-gray-500">Carbs</span>
                        </div>
                        <p className="text-lg font-bold text-white">{totals.carbs}g</p>
                        <div className="mt-1 h-1 rounded-full bg-white/5">
                            <div
                                className="h-full rounded-full bg-amber-400 transition-all"
                                style={{ width: `${Math.min((totals.carbs / 300) * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    <div className="text-center">
                        <div className="mb-1 flex items-center justify-center gap-1">
                            <Droplets className="h-3 w-3 text-blue-400" />
                            <span className="text-[10px] text-gray-500">Fats</span>
                        </div>
                        <p className="text-lg font-bold text-white">{totals.fats}g</p>
                        <div className="mt-1 h-1 rounded-full bg-white/5">
                            <div
                                className="h-full rounded-full bg-blue-400 transition-all"
                                style={{ width: `${Math.min((totals.fats / 80) * 100, 100)}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Meal Button / Form */}
            {!showForm ? (
                <button
                    onClick={() => setShowForm(true)}
                    className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
                >
                    <Plus className="h-4 w-4" />
                    Log Meal
                </button>
            ) : (
                <div className="mb-6 rounded-2xl border border-white/5 bg-white/[0.03] p-4 space-y-3">
                    <input
                        type="text"
                        value={food}
                        onChange={(e) => setFood(e.target.value)}
                        placeholder="Food name (e.g. Chicken Breast)"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">
                                <Flame className="mr-1 inline h-3 w-3 text-orange-400" />
                                Calories
                            </label>
                            <input
                                type="number"
                                value={calories}
                                onChange={(e) => setCalories(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">
                                <Beef className="mr-1 inline h-3 w-3 text-red-400" />
                                Protein (g)
                            </label>
                            <input
                                type="number"
                                value={protein}
                                onChange={(e) => setProtein(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">
                                <Wheat className="mr-1 inline h-3 w-3 text-amber-400" />
                                Carbs (g)
                            </label>
                            <input
                                type="number"
                                value={carbs}
                                onChange={(e) => setCarbs(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">
                                <Droplets className="mr-1 inline h-3 w-3 text-blue-400" />
                                Fats (g)
                            </label>
                            <input
                                type="number"
                                value={fats}
                                onChange={(e) => setFats(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowForm(false)}
                            className="rounded-xl bg-white/[0.05] px-4 py-3 text-sm text-gray-400 transition hover:bg-white/[0.1]"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAdd}
                            disabled={!food || !calories}
                            className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
                        >
                            Save Meal
                        </button>
                    </div>
                </div>
            )}

            {/* Today's Meals */}
            <div>
                <h2 className="mb-3 text-sm font-semibold text-gray-400">
                    Today&apos;s Meals ({logs.length})
                </h2>
                {logs.length === 0 ? (
                    <p className="text-center text-sm text-gray-600 py-8">No meals logged today</p>
                ) : (
                    <div className="space-y-2">
                        {logs.map((log) => (
                            <div
                                key={log.id}
                                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3"
                            >
                                <div>
                                    <p className="text-sm font-medium text-white">{log.food}</p>
                                    <p className="text-xs text-gray-500">
                                        {log.calories} kcal · {log.protein}g P · {log.carbs}g C · {log.fats}g F
                                    </p>
                                </div>
                                <button
                                    onClick={() => log.id && handleDelete(log.id)}
                                    className="rounded-lg p-2 text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

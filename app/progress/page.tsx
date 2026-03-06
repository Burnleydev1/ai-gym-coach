'use client';

import { useEffect, useState } from 'react';
import { getBodyStats, getWorkouts, addBodyStat, deleteBodyStat, todayString } from '@/lib/storage';
import type { BodyStat, Workout } from '@/lib/db';
import { WeightChart, StrengthChart, ConsistencyChart } from '@/components/Charts';
import { Plus, Trash2, Scale } from 'lucide-react';

export default function ProgressPage() {
    const [bodyStats, setBodyStats] = useState<BodyStat[]>([]);
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form state
    const [weight, setWeight] = useState('');
    const [bodyFat, setBodyFat] = useState('');
    const [waist, setWaist] = useState('');
    const [chest, setChest] = useState('');
    const [arms, setArms] = useState('');
    const [legs, setLegs] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        const [b, w] = await Promise.all([getBodyStats(30), getWorkouts(50)]);
        setBodyStats(b);
        setWorkouts(w);
        setLoading(false);
    }

    const handleAddStat = async () => {
        if (!weight) return;
        await addBodyStat({
            date: todayString(),
            weight: parseFloat(weight) || 0,
            bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
            waist: waist ? parseFloat(waist) : undefined,
            chest: chest ? parseFloat(chest) : undefined,
            arms: arms ? parseFloat(arms) : undefined,
            legs: legs ? parseFloat(legs) : undefined,
        });
        setWeight('');
        setBodyFat('');
        setWaist('');
        setChest('');
        setArms('');
        setLegs('');
        setShowForm(false);
        loadData();
    };

    const handleDeleteStat = async (id: number) => {
        await deleteBodyStat(id);
        loadData();
    };

    // Chart data — weight trend
    const reversedStats = bodyStats.slice().reverse();
    const weightLabels = reversedStats.map((b) => b.date.slice(5));
    const weightData = reversedStats.map((b) => b.weight);

    // Chart data — strength (find most common exercise and track top set)
    const exerciseFreq: Record<string, number> = {};
    workouts.forEach((w) => w.exercises.forEach((ex) => {
        exerciseFreq[ex.name] = (exerciseFreq[ex.name] || 0) + 1;
    }));
    const topExercise = Object.entries(exerciseFreq).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    const strengthEntries = workouts
        .filter((w) => w.exercises.some((ex) => ex.name === topExercise))
        .slice(0, 12)
        .reverse()
        .map((w) => {
            const ex = w.exercises.find((e) => e.name === topExercise)!;
            const topSet = Math.max(...ex.sets.map((s) => s.weight));
            return { date: w.date.slice(5), weight: topSet };
        });

    // Chart data — consistency (workouts per week, last 8 weeks)
    const weeklyWorkouts: Record<string, number> = {};
    workouts.forEach((w) => {
        const d = new Date(w.date);
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        const key = weekStart.toISOString().split('T')[0].slice(5);
        weeklyWorkouts[key] = (weeklyWorkouts[key] || 0) + 1;
    });
    const consistencyLabels = Object.keys(weeklyWorkouts).slice(-8);
    const consistencyData = consistencyLabels.map((k) => weeklyWorkouts[k]);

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
                <h1 className="text-2xl font-bold text-white">Progress</h1>
                <p className="text-sm text-gray-500">Track your body and strength gains</p>
            </div>

            {/* Log body stats */}
            {!showForm ? (
                <button
                    onClick={() => setShowForm(true)}
                    className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
                >
                    <Scale className="h-4 w-4" />
                    Log Body Stats
                </button>
            ) : (
                <div className="mb-6 rounded-2xl border border-white/5 bg-white/[0.03] p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Weight (kg) *</label>
                            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Body Fat (%)</label>
                            <input type="number" value={bodyFat} onChange={(e) => setBodyFat(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Waist (cm)</label>
                            <input type="number" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Chest (cm)</label>
                            <input type="number" value={chest} onChange={(e) => setChest(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Arms (cm)</label>
                            <input type="number" value={arms} onChange={(e) => setArms(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div>
                            <label className="mb-1 block text-[10px] text-gray-500">Legs (cm)</label>
                            <input type="number" value={legs} onChange={(e) => setLegs(e.target.value)} placeholder="0" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50" />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setShowForm(false)} className="rounded-xl bg-white/[0.05] px-4 py-3 text-sm text-gray-400 transition hover:bg-white/[0.1]">Cancel</button>
                        <button onClick={handleAddStat} disabled={!weight} className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-30 active:scale-[0.98]">Save</button>
                    </div>
                </div>
            )}

            {/* Weight Trend Chart */}
            {weightData.length > 1 && (
                <div className="mb-6">
                    <h2 className="mb-3 text-sm font-semibold text-gray-400">Weight Trend</h2>
                    <div className="stat-card">
                        <WeightChart labels={weightLabels} data={weightData} />
                    </div>
                </div>
            )}

            {/* Strength Chart */}
            {strengthEntries.length > 1 && (
                <div className="mb-6">
                    <h2 className="mb-3 text-sm font-semibold text-gray-400">
                        Strength — {topExercise}
                    </h2>
                    <div className="stat-card">
                        <StrengthChart
                            labels={strengthEntries.map((e) => e.date)}
                            data={strengthEntries.map((e) => e.weight)}
                            label={`${topExercise} Top Set (kg)`}
                        />
                    </div>
                </div>
            )}

            {/* Consistency Chart */}
            {consistencyData.length > 1 && (
                <div className="mb-6">
                    <h2 className="mb-3 text-sm font-semibold text-gray-400">Weekly Consistency</h2>
                    <div className="stat-card">
                        <ConsistencyChart labels={consistencyLabels} data={consistencyData} />
                    </div>
                </div>
            )}

            {/* Recent Body Stats */}
            <div>
                <h2 className="mb-3 text-sm font-semibold text-gray-400">Body Stats History</h2>
                {bodyStats.length === 0 ? (
                    <p className="text-center text-sm text-gray-600 py-8">No body stats logged yet</p>
                ) : (
                    <div className="space-y-2">
                        {bodyStats.slice(0, 10).map((stat) => (
                            <div key={stat.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3">
                                <div>
                                    <p className="text-sm font-medium text-white">{stat.weight} kg</p>
                                    <p className="text-xs text-gray-500">
                                        {stat.date}
                                        {stat.bodyFat ? ` · ${stat.bodyFat}% BF` : ''}
                                        {stat.waist ? ` · ${stat.waist}cm waist` : ''}
                                    </p>
                                </div>
                                <button onClick={() => stat.id && handleDeleteStat(stat.id)} className="rounded-lg p-2 text-gray-600 transition hover:bg-red-500/10 hover:text-red-400">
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

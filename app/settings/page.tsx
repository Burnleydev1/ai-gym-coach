'use client';

import { useEffect, useState } from 'react';
import { getUserProfile, saveUserProfile } from '@/lib/storage';
import type { UserProfile } from '@/lib/db';
import { User, Save, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
    const [profile, setProfile] = useState<Omit<UserProfile, 'id'>>({
        goal: 'muscle gain',
        currentWeight: 0,
        targetWeight: 0,
        trainingDays: 3,
        experienceLevel: 'beginner',
        height: 0,
        age: 0,
    });
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadProfile() {
            const existing = await getUserProfile();
            if (existing) {
                setProfile({
                    goal: existing.goal,
                    currentWeight: existing.currentWeight,
                    targetWeight: existing.targetWeight,
                    trainingDays: existing.trainingDays,
                    experienceLevel: existing.experienceLevel,
                    height: existing.height,
                    age: existing.age,
                });
            }
            setLoading(false);
        }
        loadProfile();
    }, []);

    const handleSave = async () => {
        await saveUserProfile(profile);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const updateField = (field: keyof Omit<UserProfile, 'id'>, value: string | number) => {
        setProfile((prev) => ({ ...prev, [field]: value }));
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
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-sm text-gray-500">Your profile & preferences</p>
            </div>

            <div className="space-y-6">
                {/* Profile section */}
                <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20">
                            <User className="h-5 w-5 text-indigo-400" />
                        </div>
                        <h2 className="font-semibold text-white">Profile</h2>
                    </div>

                    <div className="space-y-4">
                        {/* Goal */}
                        <div>
                            <label className="mb-1.5 block text-xs text-gray-500">Fitness Goal</label>
                            <select
                                value={profile.goal}
                                onChange={(e) => updateField('goal', e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50"
                            >
                                <option value="muscle gain">Muscle Gain</option>
                                <option value="fat loss">Fat Loss</option>
                                <option value="strength">Strength</option>
                                <option value="endurance">Endurance</option>
                                <option value="maintenance">Maintenance</option>
                                <option value="recomposition">Body Recomposition</option>
                            </select>
                        </div>

                        {/* Experience */}
                        <div>
                            <label className="mb-1.5 block text-xs text-gray-500">Experience Level</label>
                            <div className="flex gap-2">
                                {['beginner', 'intermediate', 'advanced'].map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => updateField('experienceLevel', level)}
                                        className={`flex-1 rounded-xl px-3 py-2.5 text-xs font-medium capitalize transition ${profile.experienceLevel === level
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white/[0.05] text-gray-400 hover:bg-white/[0.1]'
                                            }`}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Training days */}
                        <div>
                            <label className="mb-1.5 block text-xs text-gray-500">Training Days / Week</label>
                            <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => updateField('trainingDays', d)}
                                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-medium transition ${profile.trainingDays === d
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white/[0.05] text-gray-400 hover:bg-white/[0.1]'
                                            }`}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Numeric fields */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs text-gray-500">Current Weight (kg)</label>
                                <input
                                    type="number"
                                    value={profile.currentWeight || ''}
                                    onChange={(e) => updateField('currentWeight', parseFloat(e.target.value) || 0)}
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-gray-500">Target Weight (kg)</label>
                                <input
                                    type="number"
                                    value={profile.targetWeight || ''}
                                    onChange={(e) => updateField('targetWeight', parseFloat(e.target.value) || 0)}
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500/50"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-gray-500">Height (cm)</label>
                                <input
                                    type="number"
                                    value={profile.height || ''}
                                    onChange={(e) => updateField('height', parseFloat(e.target.value) || 0)}
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-gray-500">Age</label>
                                <input
                                    type="number"
                                    value={profile.age || ''}
                                    onChange={(e) => updateField('age', parseInt(e.target.value) || 0)}
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save button */}
                <button
                    onClick={handleSave}
                    className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold text-white transition active:scale-[0.98] ${saved
                            ? 'bg-emerald-600'
                            : 'bg-indigo-600 hover:bg-indigo-500'
                        }`}
                >
                    {saved ? (
                        <>
                            <CheckCircle className="h-4 w-4" />
                            Saved!
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            Save Profile
                        </>
                    )}
                </button>

                {/* App Info */}
                <div className="text-center pb-4">
                    <p className="text-xs text-gray-600">AI Gym Coach v1.0</p>
                    <p className="text-[10px] text-gray-700">All data stored locally on your device</p>
                </div>
            </div>
        </div>
    );
}

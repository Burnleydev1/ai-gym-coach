'use client';

import { useEffect, useState } from 'react';
import { getWorkouts, getNutritionLogsByDateRange, getBodyStats, getUserProfile, dateNDaysAgo, todayString } from '@/lib/storage';
import type { Workout, NutritionLog, BodyStat, UserProfile } from '@/lib/db';
import WorkoutCard from '@/components/WorkoutCard';
import { WeightChart } from '@/components/Charts';
import { Dumbbell, Flame, Target, TrendingUp, Plus, Zap } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [weeklyNutrition, setWeeklyNutrition] = useState<NutritionLog[]>([]);
  const [bodyStats, setBodyStats] = useState<BodyStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [p, w, n, b] = await Promise.all([
        getUserProfile(),
        getWorkouts(5),
        getNutritionLogsByDateRange(dateNDaysAgo(7), todayString()),
        getBodyStats(10),
      ]);
      setProfile(p || null);
      setRecentWorkouts(w);
      setWeeklyNutrition(n);
      setBodyStats(b);
      setLoading(false);
    }
    loadData();
  }, []);

  // Compute weekly stats
  const weekStart = dateNDaysAgo(7);
  const thisWeekWorkouts = recentWorkouts.filter((w) => w.date >= weekStart);
  const avgCalories = weeklyNutrition.length > 0
    ? Math.round(weeklyNutrition.reduce((s, n) => s + n.calories, 0) / 7)
    : 0;
  const avgProtein = weeklyNutrition.length > 0
    ? Math.round(weeklyNutrition.reduce((s, n) => s + n.protein, 0) / 7)
    : 0;
  const currentWeight = bodyStats.length > 0 ? bodyStats[0].weight : profile?.currentWeight || 0;

  // Weight chart data
  const weightChartLabels = bodyStats.slice().reverse().map((b) => b.date.slice(5));
  const weightChartData = bodyStats.slice().reverse().map((b) => b.weight);

  if (loading) {
    return (
      <div className="page-container flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="page-container animate-in">
      {/* Header */}
      <div className="mb-6 pt-2">
        <p className="text-sm text-gray-500">Welcome back</p>
        <h1 className="text-2xl font-bold text-white">
          Dashboard
          <Zap className="ml-2 inline h-5 w-5 text-yellow-400" />
        </h1>
      </div>

      {/* Quick Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Dumbbell className="h-3.5 w-3.5 text-indigo-400" />
            <span>This Week</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-white">{thisWeekWorkouts.length}</p>
          <p className="text-xs text-gray-500">workouts</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            <span>Weight</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-white">{currentWeight || '—'}</p>
          <p className="text-xs text-gray-500">{currentWeight ? 'kg' : 'not set'}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            <span>Avg Calories</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-white">{avgCalories || '—'}</p>
          <p className="text-xs text-gray-500">{avgCalories ? 'kcal/day' : 'no data'}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Target className="h-3.5 w-3.5 text-purple-400" />
            <span>Avg Protein</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-white">{avgProtein || '—'}</p>
          <p className="text-xs text-gray-500">{avgProtein ? 'g/day' : 'no data'}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 flex gap-2">
        <Link
          href="/workouts"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Log Workout
        </Link>
        <Link
          href="/nutrition"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-4 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/[0.1] active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Log Meal
        </Link>
      </div>

      {/* Weight Chart */}
      {weightChartData.length > 1 && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-gray-400">Weight Trend</h2>
          <div className="stat-card">
            <WeightChart labels={weightChartLabels} data={weightChartData} />
          </div>
        </div>
      )}

      {/* Recent Workouts */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-400">Recent Workouts</h2>
          <Link href="/workouts" className="text-xs text-indigo-400 hover:text-indigo-300">
            View all →
          </Link>
        </div>
        {recentWorkouts.length === 0 ? (
          <div className="stat-card text-center">
            <Dumbbell className="mx-auto h-8 w-8 text-gray-600" />
            <p className="mt-2 text-sm text-gray-500">No workouts yet</p>
            <Link
              href="/workouts"
              className="mt-3 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Start First Workout
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentWorkouts.slice(0, 3).map((w) => (
              <WorkoutCard key={w.id} workout={w} />
            ))}
          </div>
        )}
      </div>

      {/* Profile Prompt */}
      {!profile && (
        <Link href="/settings" className="stat-card block text-center mb-6">
          <p className="text-sm text-gray-400">Set up your profile for personalized AI coaching</p>
          <p className="mt-1 text-xs text-indigo-400">Go to Settings →</p>
        </Link>
      )}
    </div>
  );
}

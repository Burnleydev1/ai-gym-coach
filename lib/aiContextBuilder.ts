import { getUserProfile, getWorkouts, getNutritionLogsByDateRange, getBodyStats, getAiMemory, dateNDaysAgo, todayString } from './storage';

export async function buildSystemPrompt(): Promise<string> {
    const profile = await getUserProfile();
    const workouts = await getWorkouts(20);
    const nutritionLogs = await getNutritionLogsByDateRange(dateNDaysAgo(7), todayString());
    const bodyStats = await getBodyStats(5);
    const memory = await getAiMemory();

    let prompt = `You are an AI personal fitness coach. You provide expert advice on training, nutrition, and recovery.
Be concise but thorough. Use metric units. Format responses with markdown when helpful.
Always consider progressive overload principles and the user's recovery capacity.\n\n`;

    // User profile
    if (profile) {
        prompt += `## User Profile
- Goal: ${profile.goal || 'not set'}
- Current Weight: ${profile.currentWeight || '?'}kg
- Target Weight: ${profile.targetWeight || '?'}kg
- Training Days/Week: ${profile.trainingDays || '?'}
- Experience Level: ${profile.experienceLevel || '?'}
- Height: ${profile.height || '?'}cm
- Age: ${profile.age || '?'}\n\n`;
    }

    // Recent workout history
    if (workouts.length > 0) {
        prompt += `## Recent Workouts (last ${workouts.length})\n`;
        workouts.slice(0, 10).forEach((w) => {
            prompt += `\n### ${w.date} — ${w.type || 'General'}`;
            w.exercises.forEach((ex) => {
                const setsStr = ex.sets.map((s) => `${s.weight}kg×${s.reps}`).join(', ');
                prompt += `\n- ${ex.name}: ${setsStr}`;
            });
        });
        prompt += '\n\n';
    }

    // Recent nutrition
    if (nutritionLogs.length > 0) {
        const byDate: Record<string, { cals: number; protein: number; carbs: number; fats: number }> = {};
        nutritionLogs.forEach((log) => {
            if (!byDate[log.date]) byDate[log.date] = { cals: 0, protein: 0, carbs: 0, fats: 0 };
            byDate[log.date].cals += log.calories;
            byDate[log.date].protein += log.protein;
            byDate[log.date].carbs += log.carbs;
            byDate[log.date].fats += log.fats;
        });
        prompt += `## Nutrition (last 7 days)\n`;
        Object.entries(byDate).forEach(([date, totals]) => {
            prompt += `- ${date}: ${totals.cals} kcal, ${totals.protein}g protein, ${totals.carbs}g carbs, ${totals.fats}g fat\n`;
        });
        prompt += '\n';
    }

    // Body stats
    if (bodyStats.length > 0) {
        prompt += `## Recent Body Stats\n`;
        bodyStats.forEach((bs) => {
            prompt += `- ${bs.date}: ${bs.weight}kg`;
            if (bs.bodyFat) prompt += `, ${bs.bodyFat}% BF`;
            prompt += '\n';
        });
        prompt += '\n';
    }

    // AI memory
    const memoryKeys = Object.keys(memory);
    if (memoryKeys.length > 0) {
        prompt += `## Notes About This User\n`;
        memoryKeys.forEach((k) => {
            prompt += `- ${k}: ${memory[k]}\n`;
        });
        prompt += '\n';
    }

    return prompt;
}

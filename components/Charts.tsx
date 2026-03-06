'use client';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    type ChartOptions,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// Global chart defaults for dark theme
ChartJS.defaults.color = '#6b7280';
ChartJS.defaults.borderColor = 'rgba(255,255,255,0.05)';

interface ChartProps {
    labels: string[];
    data: number[];
    label?: string;
    color?: string;
}

const baseLineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#1e1e2e',
            titleColor: '#e5e7eb',
            bodyColor: '#e5e7eb',
            borderColor: 'rgba(99,102,241,0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 10,
        },
    },
    scales: {
        x: {
            grid: { display: false },
            ticks: { font: { size: 10 } },
        },
        y: {
            grid: { color: 'rgba(255,255,255,0.03)' },
            ticks: { font: { size: 10 } },
        },
    },
    elements: {
        point: { radius: 4, hoverRadius: 6 },
        line: { tension: 0.4 },
    },
};

export function WeightChart({ labels, data, label = 'Weight (kg)' }: ChartProps) {
    return (
        <div className="h-52">
            <Line
                options={baseLineOptions}
                data={{
                    labels,
                    datasets: [
                        {
                            label,
                            data,
                            borderColor: '#818cf8',
                            backgroundColor: 'rgba(129,140,248,0.1)',
                            fill: true,
                            borderWidth: 2,
                        },
                    ],
                }}
            />
        </div>
    );
}

export function StrengthChart({ labels, data, label = 'Top Set (kg)', color = '#34d399' }: ChartProps) {
    return (
        <div className="h-52">
            <Line
                options={baseLineOptions}
                data={{
                    labels,
                    datasets: [
                        {
                            label,
                            data,
                            borderColor: color,
                            backgroundColor: color.replace(')', ',0.1)').replace('rgb', 'rgba'),
                            fill: true,
                            borderWidth: 2,
                        },
                    ],
                }}
            />
        </div>
    );
}

export function ConsistencyChart({ labels, data, label = 'Workouts' }: ChartProps) {
    const barOptions: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e1e2e',
                titleColor: '#e5e7eb',
                bodyColor: '#e5e7eb',
                borderColor: 'rgba(99,102,241,0.3)',
                borderWidth: 1,
                cornerRadius: 12,
                padding: 10,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { size: 10 } },
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.03)' },
                ticks: { stepSize: 1, font: { size: 10 } },
            },
        },
    };

    return (
        <div className="h-52">
            <Bar
                options={barOptions}
                data={{
                    labels,
                    datasets: [
                        {
                            label,
                            data,
                            backgroundColor: 'rgba(129,140,248,0.6)',
                            borderRadius: 8,
                            borderSkipped: false,
                        },
                    ],
                }}
            />
        </div>
    );
}

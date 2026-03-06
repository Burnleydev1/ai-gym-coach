'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, UtensilsCrossed, TrendingUp, Bot, LayoutDashboard } from 'lucide-react';

const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/workouts', label: 'Workouts', icon: Dumbbell },
    { href: '/nutrition', label: 'Nutrition', icon: UtensilsCrossed },
    { href: '/progress', label: 'Progress', icon: TrendingUp },
    { href: '/ai-coach', label: 'AI Coach', icon: Bot },
];

export default function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0d0d14]/95 backdrop-blur-xl safe-area-bottom">
            <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-xs transition-all duration-200 ${isActive
                                    ? 'text-indigo-400 scale-105'
                                    : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            <Icon className={`h-5 w-5 ${isActive ? 'drop-shadow-[0_0_6px_rgba(129,140,248,0.6)]' : ''}`} />
                            <span className="font-medium">{item.label}</span>
                            {isActive && (
                                <span className="absolute -top-px left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-indigo-400" />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Scale,
  LineChart,
  Activity,
  User,
  LogOut,
  Flame,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/workouts', label: 'Workouts', icon: Dumbbell },
  { href: '/dashboard/meals', label: 'Meals', icon: Apple },
  { href: '/dashboard/weight', label: 'Weight', icon: Scale },
  { href: '/dashboard/analytics', label: 'Analytics', icon: LineChart },
  { href: '/dashboard/live', label: 'Live', icon: Activity },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useAuthStore((s) => s.signOut);
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 px-3 py-5 sticky top-0 h-screen border-r border-white/5 bg-bg-soft/30 backdrop-blur-xl">
      <Link href="/dashboard" className="flex items-center gap-2 px-2 mb-6 group">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-emerald via-brand-cyan to-brand-indigo grid place-items-center shadow-glow">
          <Flame size={18} className="text-bg" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">FitForge</div>
          <div className="text-[10px] text-white/50">Forge your fitness</div>
        </div>
      </Link>

      <nav className="flex-1 space-y-1">
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition',
                active
                  ? 'text-white bg-white/[0.06]'
                  : 'text-white/70 hover:text-white hover:bg-white/[0.04]',
              )}
            >
              {active ? (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-gradient-to-b from-brand-emerald to-brand-cyan"
                />
              ) : null}
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
        <div className="px-3 py-2 text-xs">
          <div className="text-white/80 font-medium truncate">{user?.fullName ?? 'Guest'}</div>
          <div className="text-white/40 truncate">{user?.email ?? ''}</div>
        </div>
        <button
          onClick={() => {
            signOut();
            router.push('/auth/login');
          }}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/[0.04]"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}

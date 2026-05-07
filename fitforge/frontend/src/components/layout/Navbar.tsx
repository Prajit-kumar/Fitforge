'use client';

import Link from 'next/link';
import { Bell, Menu, Search } from 'lucide-react';
import { useAuthStore } from '@/store/auth';

export function Navbar({ onOpenMobile }: { onOpenMobile?: () => void }) {
  const user = useAuthStore((s) => s.user);
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-bg/40 border-b border-white/5">
      <div className="flex items-center justify-between px-4 md:px-6 h-14">
        <button
          onClick={onOpenMobile}
          className="md:hidden btn-ghost h-9 w-9 p-0 grid place-items-center"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div className="hidden md:flex items-center gap-2 text-white/40">
          <Search size={14} />
          <span className="text-sm">Search workouts, meals, sessions…</span>
          <kbd className="ml-2 text-[10px] px-1.5 py-0.5 rounded border border-white/10 text-white/60">
            ⌘ K
          </kbd>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-ghost h-9 w-9 p-0 grid place-items-center" aria-label="Notifications">
            <Bell size={16} />
          </button>
          <Link href="/dashboard/profile" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-emerald via-brand-cyan to-brand-indigo grid place-items-center text-bg text-xs font-semibold">
              {(user?.fullName ?? 'F F').split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}

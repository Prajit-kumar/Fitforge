'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { useAuthStore } from '@/store/auth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { initialised, user } = useAuthStore();

  useEffect(() => {
    if (initialised && !user) router.replace('/auth/login');
  }, [initialised, user, router]);

  if (!initialised) {
    return (
      <div className="min-h-screen grid place-items-center text-white/50 text-sm">
        Loading FitForge…
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar />
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

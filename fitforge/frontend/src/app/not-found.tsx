import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center px-6">
      <div className="text-center max-w-md">
        <div className="text-6xl font-semibold tracking-tight bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">
          404
        </div>
        <p className="mt-3 text-white/60">This page wandered off the trail.</p>
        <Link href="/" className="btn-primary mt-5 inline-flex">Go home</Link>
      </div>
    </main>
  );
}

import { LineChart, ShieldCheck, Target } from 'lucide-react';
import { Logo, LogoMark } from '@/components/layout/Logo';

const POINTS = [
  {
    icon: LineChart,
    title: 'See where your money goes',
    body: 'Income, spending and savings for every month, in one view.',
  },
  {
    icon: Target,
    title: 'Set budgets that hold',
    body: 'Per-category limits with alerts before you go over.',
  },
  {
    icon: ShieldCheck,
    title: 'Your data stays yours',
    body: 'A private account. No bank connection required.',
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Context panel: desktop only, so the phone layout stays focused. */}
      <aside className="hidden w-1/2 flex-col justify-between bg-ink-900 p-10 lg:flex xl:p-14">
        <div className="flex items-center gap-2">
          <LogoMark className="bg-white/10" />
          <span className="text-md font-semibold tracking-tight text-white">Finance Tracker</span>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Know exactly where you stand.
          </h2>
          <ul className="mt-8 space-y-6">
            {POINTS.map((point) => (
              <li key={point.title} className="flex gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-white"
                >
                  <point.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-base font-medium text-white">{point.title}</p>
                  <p className="mt-0.5 text-sm text-ink-400">{point.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-500">Personal finance tracking, self-hosted.</p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="mt-8 lg:mt-0">{children}</div>
        </div>
      </main>
    </div>
  );
}

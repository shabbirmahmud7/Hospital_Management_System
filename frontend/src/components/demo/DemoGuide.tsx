import { useEffect, useState } from 'react';
import { Compass, X, ArrowRight, RotateCcw, Repeat } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { navigate } from '@/router/Router';
import { useDemo } from '@/lib/demo';
import type { UserRole } from '@/types';

interface Step {
  title: string;
  detail: string;
  to: string;
}

const STEPS: Record<UserRole, { intro: string; steps: Step[] }> = {
  super_admin: {
    intro: 'You can do everything, including managing staff accounts and roles.',
    steps: [
      { title: 'Create a staff account', detail: 'Add a doctor login and link it to a doctor profile, or add a receptionist.', to: '/dashboard/users' },
      { title: 'Read the live analytics', detail: 'Six months of revenue, appointment load and bed occupancy, computed from the data.', to: '/dashboard' },
      { title: 'Download a PDF report', detail: 'Revenue, appointments, departments or doctors, as a printable PDF.', to: '/dashboard/reports' },
      { title: 'Answer the contact inbox', detail: 'Messages sent from the public site\'s contact form land here.', to: '/dashboard/messages' },
    ],
  },
  admin: {
    intro: 'Clinical work, billing, pharmacy inventory and reports. Staff accounts are for the Super Admin.',
    steps: [
      { title: 'Restock low inventory', detail: 'Filter the pharmacy stock by "low stock" or "expiring soon" and restock an item.', to: '/dashboard/pharmacy' },
      { title: 'Settle an overdue invoice', detail: 'Open an overdue bill, record a payment and download the PDF.', to: '/dashboard/billing' },
      { title: 'Add a doctor or department', detail: 'New doctors show up on the public site and in the booking flow straight away.', to: '/dashboard/doctors' },
      { title: 'Download a PDF report', detail: 'Revenue, appointments, departments or doctors, as a printable PDF.', to: '/dashboard/reports' },
    ],
  },
  doctor: {
    intro: 'You are Dr. Bikash Shrestha. Every list here shows only your own patients and work.',
    steps: [
      { title: 'See today\'s schedule', detail: 'Your appointments, weekly load and pending refill requests.', to: '/dashboard' },
      { title: 'Run your queue', detail: 'Start a consultation with the next patient, then mark it done.', to: '/dashboard/queue' },
      { title: 'Write a prescription', detail: 'Pick a patient, add medications with dosage and duration, and save.', to: '/dashboard/prescriptions' },
      { title: 'Add a medical record', detail: 'Lab reports, imaging, vitals or a diagnosis, with a status flag.', to: '/dashboard/records' },
    ],
  },
  receptionist: {
    intro: 'The front desk: patients, appointments, the queue, billing and the pharmacy counter.',
    steps: [
      { title: 'Check in an appointment', detail: 'Checking in a confirmed appointment issues a queue token.', to: '/dashboard/appointments' },
      { title: 'Sell at the pharmacy counter', detail: 'Search medicines, build a cart, take payment and print the receipt.', to: '/dashboard/pharmacy' },
      { title: 'Register a walk-in patient', detail: 'Add a patient, then book them in or add them to the queue.', to: '/dashboard/patients' },
      { title: 'Take a payment', detail: 'Record a payment against a pending invoice and download it as a PDF.', to: '/dashboard/billing' },
    ],
  },
  patient: {
    intro: 'You are Hari Prasad Sharma, a patient with an active prescription and billing history.',
    steps: [
      { title: 'Book an appointment', detail: 'Pick a doctor, choose an open time slot and confirm.', to: '/book' },
      { title: 'Request a refill', detail: 'Ask for a refill on an active prescription. Staff see it on their dashboard.', to: '/portal/prescriptions' },
      { title: 'Download an invoice', detail: 'Every hospital bill is available as a PDF.', to: '/portal/billing' },
      { title: 'Check your records', detail: 'Lab reports, imaging and vitals your doctors have recorded.', to: '/portal/records' },
    ],
  },
};

const SEEN_KEY = 'maxima_demo_guide_seen';

function markSeen(role: string): boolean {
  try {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]') as string[];
    if (seen.includes(role)) return false;
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, role]));
    return true;
  } catch {
    return false;
  }
}

/** Floating guide for the public demo: what this role can try, one click away. */
export function DemoGuide() {
  const { user, logout } = useAuth();
  const demo = useDemo();
  const [open, setOpen] = useState(false);

  // Open by itself the first time each role signs in.
  useEffect(() => {
    if (demo.enabled && user && markSeen(user.role)) setOpen(true);
  }, [demo.enabled, user]);

  if (!demo.enabled || !user) return null;

  const guide = STEPS[user.role];
  const label = demo.accounts.find((a) => a.key === user.role)?.label ?? 'Demo';

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const switchRole = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-elevated transition-all hover:bg-primary-700"
        >
          <Compass className="h-4 w-4" />
          Demo guide
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Demo guide"
          className="fixed bottom-5 right-5 z-40 flex max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-elevated animate-scale-in"
        >
          <div className="flex items-start justify-between bg-gradient-to-br from-primary-600 to-primary-800 px-5 py-4 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-100">Demo guide · {label}</p>
              <p className="mt-1 text-sm text-primary-50">{guide.intro}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close guide" className="-mr-1 rounded-lg p-1 text-primary-100 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          <ol className="flex-1 space-y-1 overflow-y-auto scrollbar-thin p-3">
            {guide.steps.map((step, i) => (
              <li key={step.title}>
                <button
                  onClick={() => go(step.to)}
                  className="group flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-gray-50"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary-700">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                      {step.title}
                      <ArrowRight className="h-3.5 w-3.5 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-500" />
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">{step.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="space-y-2 border-t border-gray-100 bg-gray-50 px-5 py-3">
            <button onClick={switchRole} className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700">
              <Repeat className="h-4 w-4" />
              Try another role
            </button>
            {demo.resetNote && (
              <p className="flex items-center gap-1.5 text-xs text-gray-400">
                <RotateCcw className="h-3 w-3" />
                {demo.resetNote}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

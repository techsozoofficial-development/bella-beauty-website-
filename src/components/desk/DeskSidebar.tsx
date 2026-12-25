import { Link } from 'react-router-dom';
import type { DeskView } from './types';

interface NavTabItem {
  view: DeskView;
  label: string;
  countKey?: 'appointments' | 'enquiries' | 'customers' | 'bills';
  icon: (props: { className?: string }) => React.JSX.Element;
}

function HomeGridIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

function CalendarTabIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function UsersTabIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ReceiptTabIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 3v18l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V3l-3 2-2.5-2-2.5 2L9.5 3 7 5 4 3z" />
      <path d="M8 9h8M8 13h6" />
    </svg>
  );
}

function InboxTabIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

function LogOutIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function ExternalIcon({ className = 'w-[16px] h-[16px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

const NAV_TABS: readonly NavTabItem[] = [
  { view: 'Overview', label: 'Overview', icon: HomeGridIcon },
  {
    view: 'Appointments',
    label: 'Appointments',
    countKey: 'appointments',
    icon: CalendarTabIcon,
  },
  { view: 'Enquiries', label: 'Enquiries', countKey: 'enquiries', icon: InboxTabIcon },
  { view: 'Customers', label: 'Customers', countKey: 'customers', icon: UsersTabIcon },
  { view: 'Bills', label: 'Bills', countKey: 'bills', icon: ReceiptTabIcon },
];

interface DeskSidebarProps {
  currentView: DeskView;
  counts: {
    appointments: number;
    enquiries: number;
    customers: number;
    bills: number;
  };
  onNavigate: (view: DeskView) => void;
  onSignOut: () => void;
}

export function DeskSidebar({
  currentView,
  counts,
  onNavigate,
  onSignOut,
}: DeskSidebarProps) {
  const activeTab: DeskView =
    currentView === 'Profile'
      ? 'Customers'
      : currentView === 'New bill'
        ? 'Bills'
        : currentView;

  return (
    <aside className="sticky top-0 z-10 bg-white/92 backdrop-blur-xl flex flex-row min-[901px]:flex-col items-center min-[901px]:items-stretch justify-between min-[901px]:justify-start flex-wrap min-[901px]:flex-nowrap gap-x-3 gap-y-2.5 min-[901px]:gap-7 px-[4%] py-3 min-[901px]:px-4 min-[901px]:py-6 h-auto min-[901px]:h-screen border-b min-[901px]:border-b-0 min-[901px]:border-r border-[#ebdfef] shadow-[0_6px_24px_-18px_rgba(54,24,63,0.16)] min-[901px]:shadow-[4px_0_24px_-18px_rgba(54,24,63,0.1)]">
      {/* Brand header */}
      <div className="flex items-center gap-2.5 min-[901px]:flex-col min-[901px]:items-center min-[901px]:pb-5 min-[901px]:border-b min-[901px]:border-[#f1e7f4]">
        <Link to="/" className="inline-flex items-center shrink-0 group">
          <img
            src="/logo.png"
            alt="Bella Beauty home"
            className="h-[34px] min-[901px]:h-[48px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <span className="hidden min-[420px]:inline-flex items-center gap-1.5 rounded-full bg-[#f7effa] border border-[#e7d8ee] px-2.5 py-0.5 text-[0.68rem] uppercase tracking-[0.16em] font-bold text-purple-kicker">
          <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
          Salon Desk
        </span>
      </div>

      {/* Nav items */}
      <nav
        aria-label="Dashboard"
        className="order-3 min-[901px]:order-none grid grid-cols-2 min-[520px]:grid-cols-5 min-[901px]:grid-cols-1 w-full gap-1.5 min-[901px]:gap-2"
      >
        {NAV_TABS.map((tab) => {
          const isChosen = activeTab === tab.view;
          const Icon = tab.icon;
          const count = tab.countKey ? counts[tab.countKey] : undefined;

          return (
            <button
              key={tab.view}
              type="button"
              aria-current={isChosen ? 'page' : undefined}
              onClick={() => onNavigate(tab.view)}
              className={`group relative flex items-center justify-center min-[901px]:justify-between gap-2 rounded-2xl px-2.5 py-2.5 min-[901px]:px-3.5 min-[901px]:py-3 text-[0.84rem] min-[901px]:text-[0.94rem] font-medium transition-all duration-250 active:scale-[0.98] ${
                isChosen
                  ? 'bg-gradient-to-r from-[#550674] to-[#7f1ca1] text-white shadow-[0_10px_22px_-8px_rgba(105,5,140,0.52)]'
                  : 'text-[#442c4a] hover:bg-[#f6eef9] hover:text-purple min-[901px]:hover:translate-x-1'
              }`}
            >
              <span className="flex items-center gap-2 min-[901px]:gap-2.5 min-w-0">
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 transition-transform duration-200 ${
                    isChosen ? 'text-[#f6dfa8]' : 'text-purple-soft group-hover:text-purple group-hover:scale-110'
                  }`}
                />
                <span className="truncate">{tab.label}</span>
              </span>

              {count != null && (
                <span
                  className={`hidden min-[901px]:inline-flex items-center justify-center min-w-[22px] h-[22px] rounded-full px-1.5 text-[0.72rem] font-semibold tabular-nums transition-colors ${
                    isChosen
                      ? 'bg-white/20 text-white'
                      : 'bg-[#f4e8f8] text-purple-soft group-hover:bg-purple/10 group-hover:text-purple'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom utilities */}
      <div className="flex items-center gap-1.5 min-[901px]:mt-auto min-[901px]:flex-col min-[901px]:items-stretch min-[901px]:pt-4 min-[901px]:border-t min-[901px]:border-[#f1e7f4] min-[901px]:gap-1.5">
        <Link
          to="/"
          className="hidden min-[901px]:flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[0.9rem] text-[#5c4362] hover:bg-[#f6eef9] hover:text-purple transition-all duration-200 hover:translate-x-0.5"
        >
          <ExternalIcon className="w-[16px] h-[16px] shrink-0" />
          <span>View live site</span>
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="flex items-center justify-center min-[901px]:justify-start gap-2 rounded-2xl px-3 py-2 min-[901px]:px-3.5 min-[901px]:py-2.5 text-[0.86rem] min-[901px]:text-[0.92rem] text-[#5c4362] hover:bg-[#fdf1f3] hover:text-[#9f2341] transition-all duration-200 active:scale-[0.98]"
        >
          <LogOutIcon className="w-[17px] h-[17px] shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}

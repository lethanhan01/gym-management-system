import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, CreditCard, LogOut, ShoppingBag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/authStore';
import { useSubscriptionStore } from '../../stores/subscriptionStore';
import { LanguageSwitcher, ThemeToggle, ThemeSegmentedControl } from '@/components/ui';
import NotificationBell from '@/components/shared/NotificationBell';
import { cn } from '@/lib/utils';


export default function Topbar({ className }: { className?: string } = {}) {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearSubscription = useSubscriptionStore((state) => state.clear);
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [user?.avatarUrl]);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t: tCommon } = useTranslation('common');
  const { t: tMember } = useTranslation('member');

  const role = user?.roles[0];
  const initials = user?.fullName
    ? user.fullName.trim().charAt(0).toUpperCase()
    : '?';

  const hasActiveSub = useSubscriptionStore(s => s.hasActiveSub);
  const showSubCta = role === 'member' && hasActiveSub === false && pathname !== '/member/subscription/setup';

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  function goProfile() {
    setOpen(false);
    const isOwnerInStaffMode = role === 'owner' && pathname.startsWith('/staff');
    navigate(`/${isOwnerInStaffMode ? 'staff' : role}/profile`);
  }

  function goPayment() {
    setOpen(false);
    navigate('/member/payment-accounts');
  }

  function handleLogout() {
    setOpen(false);
    clearSubscription();
    clearAuth();
    navigate('/login', { replace: true });
  }

  return (
    <div className={className ?? "fixed top-4 right-5 z-40 flex items-center gap-3"}>
      {showSubCta && (
        <button
          onClick={() => navigate('/member/subscription/setup')}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-0 bg-action-primary px-3.5 py-1.5 text-xs font-bold tracking-wide text-action-primary-fg transition-colors hover:bg-action-primary-hover"
        >
          <ShoppingBag size={13} /> {tMember('subscription.setup.title')}
        </button>
      )}

      <ThemeToggle />

      <LanguageSwitcher />

      <NotificationBell />

      {/* Avatar button + dropdown */}
      <div ref={dropdownRef} className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border-2 border-transparent bg-action-primary text-action-primary-fg-strong font-body text-sm font-bold cursor-pointer transition-colors overflow-hidden',
            open && 'border-action-accent'
          )}
        >
          {user?.avatarUrl && !imgError ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            initials
          )}
        </button>

        {open && (
          <div className="absolute right-0 top-[calc(100%+8px)] min-w-[220px] overflow-hidden rounded-2xl border border-line-subtle bg-surface-card shadow-glass backdrop-blur-xl animate-dropdown-in">
            <div className="flex items-center gap-2.5 border-b border-line-subtle px-4 pt-3.5 pb-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-action-primary text-sm font-bold text-action-primary-fg overflow-hidden">
                {user?.avatarUrl && !imgError ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  initials
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-fg-primary">{user?.fullName}</div>
                <div className="truncate text-xs text-fg-dim">
                  {role === 'member' ? (user?.memberCode ?? '--') : user?.email}
                </div>
              </div>
            </div>


            <div className="py-1.5">
              <DropdownItem icon={<User size={15} />} onClick={goProfile}>
                {tCommon('nav.profile')}
              </DropdownItem>
              {role === 'member' && (
                <DropdownItem icon={<CreditCard size={15} />} onClick={goPayment}>
                  {tMember('paymentAccounts.title')}
                </DropdownItem>
              )}
            </div>

            <div className="border-t border-line-subtle px-4 py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-2">
                {tCommon('theme.title')}
              </div>
              <ThemeSegmentedControl size="sm" fullWidth />
            </div>

            <div className="border-t border-line-subtle py-1.5">
              <DropdownItem icon={<LogOut size={15} />} onClick={handleLogout} danger>
                {tCommon('nav.logout')}
              </DropdownItem>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DropdownItem({
  icon,
  children,
  onClick,
  danger,
}: Readonly<{
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}>) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 px-4 py-2 border-0 bg-transparent text-left font-body text-xs font-medium cursor-pointer transition-colors',
        danger
          ? 'text-status-danger-fg hover:bg-status-danger-surface hover:text-status-danger-fg'
          : 'text-fg-secondary hover:bg-surface-card-hover hover:text-fg-primary'
      )}
    >
      {icon}
      {children}
    </button>
  );
}

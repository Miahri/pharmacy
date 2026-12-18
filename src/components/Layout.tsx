import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronDown, Heart, Home, LayoutGrid, MapPin, Plus, ShoppingBag, Store, User, Check, Info } from 'lucide-react';
import { BRAND } from '@/config';
import { fmtPrice, medName, useT } from '@/i18n';
import { useApp } from '@/store/app';
import { useCart } from '@/store/cart';
import { useWaitlist } from '@/store/waitlist';
import { useToast } from '@/store/toast';
import { CITIES } from '@/data/cities';
import { pharmaciesInCity, pharmacyById } from '@/data/pharmacies';
import { medById } from '@/data/medicines';
import { useCity } from '@/lib/hooks';
import type { Lang } from '@/types';
import { SearchBox } from './SearchBox';
import { Modal, cx } from './ui';

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2">
      <span className="relative grid size-9 place-items-center rounded-[12px] bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
        <Plus size={22} strokeWidth={3.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-accent-500 ring-2 ring-white" />
      </span>
      <span className={cx('text-xl font-black tracking-tight', light ? 'text-white' : 'text-ink')}>{BRAND}</span>
    </Link>
  );
}

function LangSwitch() {
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const opts: [Lang, string][] = [
    ['ru', 'RU'],
    ['tk', 'TM'],
    ['en', 'EN'],
  ];
  return (
    <div className="inline-flex rounded-full bg-white/10 p-0.5">
      {opts.map(([v, l]) => (
        <button
          key={v}
          onClick={() => setLang(v)}
          className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold transition', lang === v ? 'bg-white text-brand-900' : 'text-white/70 hover:text-white')}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function CityPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useT();
  const cityId = useApp((s) => s.cityId);
  const setCity = useApp((s) => s.setCity);
  return (
    <Modal open={open} onClose={onClose} title={t('cityTitle')}>
      <div className="grid gap-1.5">
        {CITIES.map((c) => {
          const n = pharmaciesInCity(c.id).length;
          return (
            <button
              key={c.id}
              onClick={() => {
                setCity(c.id);
                onClose();
              }}
              className={cx(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition',
                c.id === cityId ? 'bg-brand-50 ring-1 ring-brand-300' : 'hover:bg-canvas',
              )}
            >
              <MapPin size={18} className={c.id === cityId ? 'text-brand-600' : 'text-muted'} />
              <span className="flex-1 font-semibold">{c.name[lang]}</span>
              <span className="text-xs font-medium text-muted">
                {n} {t('statPharmacies')}
              </span>
              {c.id === cityId && <Check size={18} className="text-brand-600" />}
            </button>
          );
        })}
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-2xl bg-canvas p-3 text-xs text-muted">
        <Info size={14} className="mt-0.5 shrink-0" />
        {t('cityNote')}
      </p>
    </Modal>
  );
}

function Notifications() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useWaitlist((s) => s.notifications);
  const markAllRead = useWaitlist((s) => s.markAllRead);
  const unread = list.filter((n) => !n.read).length;
  const navigate = useNavigate();

  useEffect(() => {
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative grid size-10 place-items-center rounded-2xl hover:bg-canvas" aria-label={t('navNotifications')}>
        <Bell size={21} />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 top-full z-[1300] mt-2 w-[min(360px,calc(100vw-2rem))] rounded-3xl bg-white p-2 shadow-lift ring-1 ring-line"
          >
            <div className="flex items-center justify-between px-3 py-2">
              <span className="font-bold">{t('navNotifications')}</span>
              {unread > 0 && (
                <button className="text-xs font-semibold text-brand-700 hover:underline" onClick={markAllRead}>
                  {t('markAllRead')}
                </button>
              )}
            </div>
            {list.length === 0 ? (
              <div className="px-3 pb-5 pt-2 text-sm text-muted">{t('noNotifications')}</div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {list.map((n) => {
                  const med = medById(n.medId);
                  const ph = pharmacyById(n.pharmacyId);
                  if (!med || !ph) return null;
                  return (
                    <button
                      key={n.id}
                      onClick={() => {
                        setOpen(false);
                        markAllRead();
                        navigate(`/medicine/${med.id}`);
                      }}
                      className="flex w-full gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-canvas"
                    >
                      <span className={cx('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-line' : 'bg-accent-500')} />
                      <span className="text-sm">
                        {t('arrivedNotif', { med: medName(med, lang), ph: ph.name, p: fmtPrice(n.price, lang) })}
                        <span className="mt-0.5 block text-xs text-muted">{new Date(n.at).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CartButton() {
  const { t } = useT();
  const count = useCart((s) => s.items.reduce((a, i) => a + i.qty, 0));
  return (
    <Link to="/cart" className="relative grid size-10 place-items-center rounded-2xl hover:bg-canvas" aria-label={t('navCart')}>
      <ShoppingBag size={21} />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white ring-2 ring-white"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

function Header() {
  const { t, lang } = useT();
  const city = useCity();
  const [cityOpen, setCityOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [params] = useSearchParams();
  const currentQ = pathname === '/search' ? (params.get('q') ?? '') : '';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 280);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showSearch = !isHome || scrolled;
  const navCls = ({ isActive }: { isActive: boolean }) =>
    cx('rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:text-ink');

  return (
    <>
      <div className="flex items-center justify-center gap-1.5 bg-amber-300 px-4 py-1.5 text-center text-xs font-bold text-amber-950">
        <Info size={14} className="shrink-0" /> {t('demo')}
      </div>
      <div className="bg-brand-950 text-white">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-xs">
          <button onClick={() => setCityOpen(true)} className="flex items-center gap-1.5 font-semibold hover:text-brand-200">
            <MapPin size={14} />
            {city.name[lang]}
            <ChevronDown size={14} />
          </button>
          <LangSwitch />
        </div>
      </div>
      <header className="sticky top-0 z-[1100] border-b border-line/80 bg-white/85 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center gap-3 lg:gap-6">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink to="/search" className={navCls}>
              {t('navCatalog')}
            </NavLink>
            <NavLink to="/pharmacies" className={navCls}>
              {t('navPharmacies')}
            </NavLink>
          </nav>
          <div className={cx('hidden max-w-xl flex-1 transition-all duration-300 md:block', showSearch ? 'opacity-100' : 'pointer-events-none opacity-0')}>
            <SearchBox key={pathname} initial={currentQ} />
          </div>
          <div className="ml-auto flex items-center gap-0.5">
            <Notifications />
            <Link to="/profile?tab=favorites" className="hidden size-10 place-items-center rounded-2xl hover:bg-canvas sm:grid" aria-label={t('navFavorites')}>
              <Heart size={21} />
            </Link>
            <CartButton />
            <Link to="/profile" className="hidden size-10 place-items-center rounded-2xl hover:bg-canvas sm:grid" aria-label={t('navProfile')}>
              <User size={21} />
            </Link>
          </div>
        </div>
        {!isHome && (
          <div className="container-x pb-3 md:hidden">
            <SearchBox key={pathname} initial={currentQ} />
          </div>
        )}
      </header>
      <CityPicker open={cityOpen} onClose={() => setCityOpen(false)} />
    </>
  );
}

function MobileTabBar() {
  const { t } = useT();
  const count = useCart((s) => s.items.reduce((a, i) => a + i.qty, 0));
  const tabs = [
    { to: '/', icon: Home, label: t('navHome'), end: true },
    { to: '/search', icon: LayoutGrid, label: t('navCatalog') },
    { to: '/pharmacies', icon: Store, label: t('navPharmacies') },
    { to: '/cart', icon: ShoppingBag, label: t('navCart'), badge: count },
    { to: '/profile', icon: User, label: t('navProfile') },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[1100] border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5">
        {tabs.map(({ to, icon: Icon, label, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cx('relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold', isActive ? 'text-brand-700' : 'text-muted')}
          >
            <Icon size={22} />
            {label}
            {!!badge && <span className="absolute right-[22%] top-1 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] text-white">{badge}</span>}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-20 bg-brand-950 pb-24 pt-12 text-white/70 md:pb-12">
      <div className="container-x grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-3 max-w-sm text-sm">{t('footerAbout')}</p>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-bold text-white">{t('navCatalog')}</div>
          <ul className="space-y-2">
            <li><Link className="hover:text-white" to="/search">{t('medicines')}</Link></li>
            <li><Link className="hover:text-white" to="/pharmacies">{t('pharmacies')}</Link></li>
            <li><Link className="hover:text-white" to="/profile?tab=waitlist">{t('promoWaitTitle')}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-bold text-white">{t('footerForPharmacies')}</div>
          <ul className="space-y-2">
            <li><span className="cursor-default">{t('footerConnect')}</span></li>
            <li><span className="cursor-default">{t('footerHelp')}</span></li>
            <li>+993 12 00-00-00</li>
          </ul>
        </div>
      </div>
      <div className="container-x mt-10 border-t border-white/10 pt-6 text-xs text-white/50">
        {t('footerDisclaimer')} · {t('demo')} · © {new Date().getFullYear()} {BRAND}
      </div>
    </footer>
  );
}

function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[3000] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {toasts.map((tst) => (
          <motion.div
            key={tst.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lift"
          >
            <span className={cx('grid size-6 place-items-center rounded-full', tst.tone === 'ok' ? 'bg-brand-500' : 'bg-white/15')}>
              <Check size={14} />
            </span>
            {tst.text}
            {tst.action && (
              <Link to={tst.action.href} onClick={() => dismiss(tst.id)} className="ml-1 text-brand-300 hover:text-brand-200">
                {tst.action.label} →
              </Link>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export function Layout() {
  const lang = useApp((s) => s.lang);
  useEffect(() => {
    document.documentElement.lang = lang === 'tk' ? 'tk' : lang;
  }, [lang]);
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
      <Toaster />
    </div>
  );
}


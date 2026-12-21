import {
  Building2,
  ChevronDown,
  Compass,
  Crown,
  Heart,
  Home,
  ListChecks,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Rocket,
  Search,
  UserCircle2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ListingFilters } from '../api/condoApi';
import { setUiLang, useT, useUiLang } from '../i18n/language';
import type { UserProfile } from '../types/platform';
import type { LifestyleTag } from './FilterBar';
import { QuickSearchMenu } from './QuickSearchMenu';

export type NavTab =
  | 'home'
  | 'browse'
  | 'favorites'
  | 'mine'
  | 'chat'
  | 'wallet'
  | 'packages'
  | 'ads'
  | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onQuickSearch: (patch: Partial<ListingFilters>, lifestyle?: LifestyleTag) => void;
  onOpenPostModal: () => void;
  onOpenAuthModal: () => void;
  favoritesCount: number;
  myListingsCount: number;
  unreadChatCount: number;
  currentUser: UserProfile | null;
}

export function Navbar({
  activeTab,
  onChangeTab,
  onQuickSearch,
  onOpenPostModal,
  onOpenAuthModal,
  favoritesCount,
  myListingsCount,
  unreadChatCount,
  currentUser,
}: NavbarProps) {
  const t = useT();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobileActionsOpen, setIsMobileActionsOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState<'hover' | 'desktop' | 'mobile' | null>(null);
  const desktopMore = useRef<HTMLDetailsElement>(null);
  const desktopMoreTrigger = useRef<HTMLElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const morePanel = useRef<HTMLDivElement>(null);
  const mobileActionsAnchor = useRef<HTMLDivElement>(null);
  const mobileActionsButton = useRef<HTMLButtonElement>(null);
  const quickSearchAnchor = useRef<HTMLDivElement>(null);
  const quickSearchTrigger = useRef<HTMLButtonElement>(null);
  const quickSearchPanel = useRef<HTMLDivElement>(null);
  const quickSearchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const quickSearchId = useId();
  const lang = useUiLang();
  const useListingType = activeTab === 'home' || activeTab === 'browse';

  useEffect(() => {
    if (!isMoreOpen) return;
    morePanel.current?.querySelector('button')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setIsMoreOpen(false);
      moreButton.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMoreOpen]);

  useEffect(() => {
    if (!isMobileActionsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!mobileActionsAnchor.current?.contains(event.target)) {
        setIsMobileActionsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setIsMobileActionsOpen(false);
      mobileActionsButton.current?.focus();
    };
    const smUp = window.matchMedia('(min-width: 40rem)');
    const closeOnSmUp = () => {
      if (smUp.matches) setIsMobileActionsOpen(false);
    };
    smUp.addEventListener('change', closeOnSmUp);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      smUp.removeEventListener('change', closeOnSmUp);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isMobileActionsOpen]);

  useEffect(() => {
    if (!quickSearch) return;
    if (quickSearch === 'mobile') quickSearchPanel.current?.focus({ preventScroll: true });

    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!quickSearchAnchor.current?.contains(event.target) && !quickSearchPanel.current?.contains(event.target)) {
        setQuickSearch(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      if (quickSearch === 'mobile') moreButton.current?.focus({ preventScroll: true });
      else if (quickSearchAnchor.current?.contains(document.activeElement)) quickSearchTrigger.current?.focus({ preventScroll: true });
      setQuickSearch(null);
    };
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnLayoutChange = () => setQuickSearch(null);
    desktop.addEventListener('change', closeOnLayoutChange);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      desktop.removeEventListener('change', closeOnLayoutChange);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      clearTimeout(quickSearchTimer.current);
    };
  }, [quickSearch]);

  const handleSelectTab = (tab: NavTab) => {
    if (desktopMore.current) desktopMore.current.open = false;
    onChangeTab(tab);
    setIsMoreOpen(false);
    setIsMobileActionsOpen(false);
    setQuickSearch(null);
  };

  const quickSearchMenu = quickSearch && (
    <div
      ref={quickSearchPanel}
      id={quickSearchId}
      role="region"
      aria-label={t('ค้นหาด่วน')}
      tabIndex={quickSearch === 'mobile' ? -1 : undefined}
      className="absolute inset-x-3 top-full z-50 mx-auto max-h-[calc(100dvh-10rem)] max-w-[44rem] overflow-y-auto overscroll-contain rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xl focus:outline-none lg:max-h-[calc(100dvh-5rem)]"
      onBlur={event => {
        if (quickSearch === 'mobile' && !event.currentTarget.contains(event.relatedTarget)) setQuickSearch(null);
      }}
    >
      {quickSearch === 'mobile' && <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-1">
        <h2 className="font-bold">{t('ค้นหาด่วน')}</h2>
        <button type="button" aria-label={t('ปิดหน้าต่าง')} className="grid size-11 place-items-center rounded-lg hover:bg-brand-50" onClick={() => {
          setQuickSearch(null);
          moreButton.current?.focus({ preventScroll: true });
        }}><X size={19} aria-hidden="true" /></button>
      </div>}
      <QuickSearchMenu onApplyFilter={(patch, lifestyle) => {
        setQuickSearch(null);
        onQuickSearch(patch, lifestyle);
      }} />
    </div>
  );

  return (
    <>
      <header id="site-header" className={`sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md ${useListingType ? 'listing-typography' : ''}`}>
        <div className="mx-auto flex min-h-[57px] max-w-7xl items-center justify-between gap-x-2 px-3 py-2 sm:px-4 lg:gap-x-3 lg:px-5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="flex shrink-0 items-center gap-2 text-left transition-opacity hover:opacity-85 cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-brand-600 to-brand-800 text-white shadow-md shadow-brand-500/20">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Condo<span className="text-brand-600">Hub</span>
              </span>
              </div>
          </button>

          {/* Desktop Nav Links (lg+) */}
          <nav aria-label={t('เมนูหลัก')} className="hidden shrink-0 items-center gap-0.5 lg:flex">
            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'home'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>{t("หน้าแรก")}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('browse')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'browse'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>{t("ค้นหาคอนโด")}</span>
            </button>

            <div ref={quickSearchAnchor}
              onPointerEnter={event => {
                if (event.pointerType !== 'mouse') return;
                clearTimeout(quickSearchTimer.current);
                if (!quickSearch) setQuickSearch('hover');
              }}
              onPointerLeave={event => {
                if (event.pointerType !== 'mouse' || quickSearch !== 'hover') return;
                quickSearchTimer.current = setTimeout(() => {
                  if (!quickSearchAnchor.current?.contains(document.activeElement)) {
                    setQuickSearch(current => current === 'hover' ? null : current);
                  }
                }, 160);
              }}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setQuickSearch(null);
              }}
            >
              <button
                ref={quickSearchTrigger}
                type="button"
                onClick={() => setQuickSearch(current => current === 'desktop' ? null : 'desktop')}
                aria-expanded={quickSearch !== null && quickSearch !== 'mobile'}
                aria-controls={quickSearch && quickSearch !== 'mobile' ? quickSearchId : undefined}
                className={`relative flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${quickSearch ? 'bg-brand-700 text-white after:absolute after:inset-x-0 after:top-full after:h-4' : 'text-brand-700 hover:bg-brand-50'}`}
              >
                <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t("ค้นหาด่วน")}</span>
                <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 motion-safe:transition-transform ${quickSearch ? 'rotate-180' : ''}`} />
              </button>
              {quickSearch !== 'mobile' && quickSearchMenu}
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('chat')}
              aria-current={activeTab === 'chat' ? 'page' : undefined}
              className={`relative flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'chat'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span className={currentUser ? undefined : 'sr-only xl:not-sr-only'}>{t("แชท")}</span>
              {currentUser && unreadChatCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadChatCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('wallet')}
              aria-current={activeTab === 'wallet' ? 'page' : undefined}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'wallet'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Wallet className="h-4 w-4 shrink-0" />
              <span className={currentUser ? undefined : 'sr-only xl:not-sr-only'}>{t("กระเป๋าเงิน")}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('favorites')}
              aria-label={t('รายการโปรด')}
              aria-current={activeTab === 'favorites' ? 'page' : undefined}
              className={`relative flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium hover:bg-slate-100 ${activeTab === 'favorites' ? 'bg-rose-50 text-rose-800' : 'text-slate-600'}`}
            >
              <Heart aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden xl:inline">{t('โปรด')}</span>
              {favoritesCount > 0 && <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">{favoritesCount}</span>}
            </button>

            <details
              ref={desktopMore}
              className="group relative"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return;
                event.preventDefault();
                event.currentTarget.open = false;
                desktopMoreTrigger.current?.focus();
              }}
            >
              <summary ref={desktopMoreTrigger} className={`flex min-h-9 cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold hover:bg-slate-100 [&::-webkit-details-marker]:hidden ${['packages', 'ads', 'mine', 'profile'].includes(activeTab) ? 'bg-brand-50 text-brand-800' : 'text-slate-700'}`}>
                {t('เพิ่มเติม')}
                <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {[
                  { id: 'packages' as const, label: 'แพ็กเกจสมาชิก', icon: Crown },
                  { id: 'ads' as const, label: 'จัดการโฆษณา', icon: Rocket },
                  ...(currentUser ? [
                    { id: 'mine' as const, label: 'ประกาศฉัน', icon: ListChecks },
                    { id: 'profile' as const, label: 'ข้อมูลส่วนตัว', icon: UserCircle2 },
                  ] : []),
                ].map(({ id, label, icon: Icon }) => (
                  <button key={id} type="button" onClick={() => handleSelectTab(id)} aria-current={activeTab === id ? 'page' : undefined}
                    className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold ${activeTab === id ? 'bg-brand-50 text-brand-800' : 'text-slate-700 hover:bg-slate-100'}`}>
                    <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-700" />
                    <span className="min-w-0 flex-1">{t(label)}</span>
                    {id === 'mine' && myListingsCount > 0 && <span className="rounded-full bg-brand-100 px-1.5 text-xs text-brand-800">{myListingsCount}</span>}
                  </button>
                ))}
              </div>
            </details>
          </nav>

          {/* Right Actions: Language Toggle, Auth & Post (Desktop/Tablet sm+) */}
          <div className="hidden max-w-full items-center gap-1.5 sm:flex sm:gap-2 lg:shrink-0 lg:flex-nowrap">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setUiLang('th')}
                aria-label="ภาษาไทย"
                lang="th"
                aria-pressed={lang === 'th'}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${lang === 'th' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                TH
              </button>
              <button
                type="button"
                onClick={() => setUiLang('en')}
                aria-label="English"
                lang="en"
                aria-pressed={lang === 'en'}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${lang === 'en' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenAuthModal}
              aria-haspopup="dialog"
              title={t('หน้าตัวอย่างแต่ละแพ็คเกต')}
              aria-label={currentUser ? t("บัญชี {v0}", { v0: currentUser.username }) : t('หน้าตัวอย่างแต่ละแพ็คเกต')}
              className="flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer sm:px-3"
            >
              <UserCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
              <span className={currentUser ? 'hidden max-w-24 truncate sm:inline lg:hidden xl:inline xl:max-w-28' : 'whitespace-nowrap'}>
                {currentUser ? currentUser.username : t('หน้าตัวอย่างแต่ละแพ็คเกต')}
              </span>
              {currentUser && (
                <span
                  className={`hidden rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase sm:inline lg:hidden xl:inline ${
                    currentUser.tier === 'premium'
                      ? 'bg-purple-600 text-white'
                      : currentUser.tier === 'pro'
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {currentUser.tier}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPostModal}
              className="ui-motion-action flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t("ลงประกาศฟรี")}</span>
              <span className="sm:hidden">{t("ลงประกาศ")}</span>
            </button>
          </div>

          {/* Mobile Hamburger Menu (< sm) */}
          <div ref={mobileActionsAnchor} className="relative sm:hidden">
            <button
              ref={mobileActionsButton}
              type="button"
              onClick={() => setIsMobileActionsOpen((prev) => !prev)}
              aria-expanded={isMobileActionsOpen}
              aria-controls={isMobileActionsOpen ? 'mobile-header-menu' : undefined}
              aria-label={isMobileActionsOpen ? t('ปิดเมนู') : t('เปิดเมนู')}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              {isMobileActionsOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {isMobileActionsOpen && (
              <div
                id="mobile-header-menu"
                className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{t('ภาษา')}</span>
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setUiLang('th')}
                        aria-label="ภาษาไทย"
                        lang="th"
                        aria-pressed={lang === 'th'}
                        className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${lang === 'th' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        TH
                      </button>
                      <button
                        type="button"
                        onClick={() => setUiLang('en')}
                        aria-label="English"
                        lang="en"
                        aria-pressed={lang === 'en'}
                        className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${lang === 'en' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileActionsOpen(false);
                      onOpenAuthModal();
                    }}
                    aria-haspopup="dialog"
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                  >
                    <UserCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                    <span className="min-w-0 flex-1 truncate">
                      {currentUser ? currentUser.username : t('หน้าตัวอย่างแต่ละแพ็คเกต')}
                    </span>
                    {currentUser && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          currentUser.tier === 'premium'
                            ? 'bg-purple-600 text-white'
                            : currentUser.tier === 'pro'
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {currentUser.tier}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileActionsOpen(false);
                      onOpenPostModal();
                    }}
                    className="ui-motion-action flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>{t("ลงประกาศฟรี")}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        {quickSearch === 'mobile' && quickSearchMenu}
      </header>

      {/* Mobile Bottom Tab Bar (< lg) */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden"
        />
      )}

      {isMoreOpen && (
        <div id="mobile-more-menu" ref={morePanel} className={`fixed inset-x-3 bottom-[64px] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl lg:hidden ${useListingType ? 'listing-typography' : ''}`}>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setIsMoreOpen(false);
                setQuickSearch('mobile');
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-50/70 px-3 py-2 text-xs font-bold text-brand-800 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-brand-600" />
              <span>{t("ค้นหาด่วน")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('packages')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-50/70 px-3 py-2 text-xs font-bold text-amber-800 cursor-pointer"
            >
              <Crown className="h-4 w-4 text-amber-500" />
              <span>{t("แพ็กเกจสมาชิก")}</span>
            </button>
            <button type="button" onClick={() => handleSelectTab('ads')} className="flex min-h-11 items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-900">
              <Rocket aria-hidden="true" className="h-4 w-4 shrink-0" />{t(" จัดการโฆษณา")}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('favorites')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-800 cursor-pointer"
            >
              <Heart className="h-4 w-4 text-rose-500" />
              <span>{t("รายการโปรด (")}{favoritesCount})</span>
            </button>
            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectTab('mine')}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <ListChecks className="h-4 w-4 text-brand-600" />
                  <span>{t("ประกาศฉัน (")}{myListingsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab('profile')}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <UserCircle2 className="h-4 w-4 text-brand-600" />
                  <span>{t("ข้อมูลส่วนตัว")}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <nav id="mobile-site-nav" aria-label={t('เมนูมือถือ')} className={`fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-slate-200 bg-white/95 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden ${useListingType ? 'listing-typography' : ''}`}>
        <button
          type="button"
          onClick={() => handleSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'home' ? 'text-brand-700' : 'text-slate-500'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>{t("หน้าแรก")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('browse')}
          aria-current={activeTab === 'browse' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'browse' ? 'text-brand-700' : 'text-slate-500'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>{t("ค้นหาคอนโด")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('chat')}
          aria-current={activeTab === 'chat' ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'chat' ? 'text-brand-700' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <MessageSquare className="h-4 w-4" />
            {currentUser && unreadChatCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                {unreadChatCount}
              </span>
            )}
          </div>
          <span>{t("แชท")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('wallet')}
          aria-current={activeTab === 'wallet' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'wallet' ? 'text-brand-700' : 'text-slate-500'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>{t("กระเป๋าเงิน")}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsMoreOpen((prev) => !prev)}
          ref={moreButton}
          aria-expanded={isMoreOpen}
          aria-controls={isMoreOpen ? 'mobile-more-menu' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            isMoreOpen ? 'text-brand-700' : 'text-slate-500'
          }`}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span>{t("เพิ่มเติม")}</span>
        </button>
      </nav>
    </>
  );
}

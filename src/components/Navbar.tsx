import {
  Building2,
  ChevronDown,
  Compass,
  Crown,
  Heart,
  Home,
  ListChecks,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getUiLang, setUiLang, type UiLang } from '../i18n/domI18n';
import type { UserProfile } from '../types/platform';

export type NavTab =
  | 'home'
  | 'browse'
  | 'favorites'
  | 'mine'
  | 'chat'
  | 'wallet'
  | 'packages'
  | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  isQuickSearchOpen?: boolean;
  onOpenQuickSearch: () => void;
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
  isQuickSearchOpen = false,
  onOpenQuickSearch,
  onOpenPostModal,
  onOpenAuthModal,
  favoritesCount,
  myListingsCount,
  unreadChatCount,
  currentUser,
}: NavbarProps) {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [lang, setLang] = useState<UiLang>(() => getUiLang());

  useEffect(() => {
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<UiLang>).detail;
      if (next) setLang(next);
    };
    window.addEventListener('condohub-lang-change', onChange);
    return () => window.removeEventListener('condohub-lang-change', onChange);
  }, []);

  const handleSelectTab = (tab: NavTab) => {
    onChangeTab(tab);
    setIsMoreOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[57px] max-w-7xl items-center justify-between gap-1.5 px-3 sm:px-4 lg:px-5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="flex shrink-0 items-center gap-2 text-left transition-opacity hover:opacity-85 cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-700 text-white shadow-md shadow-teal-500/20">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Condo<span className="text-teal-600">Hub</span>
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium text-slate-500 2xl:block">
                ซื้อ-ขาย-เช่า คอนโด
              </span>
            </div>
          </button>

          {/* Desktop Nav Links (lg+) */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'home' && !isQuickSearchOpen
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>หน้าแรก</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('browse')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'browse' && !isQuickSearchOpen
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>ค้นหาคอนโด</span>
            </button>

            <button
              type="button"
              onClick={onOpenQuickSearch}
              aria-expanded={isQuickSearchOpen}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                isQuickSearchOpen
                  ? 'bg-teal-600 text-white'
                  : 'text-teal-700 hover:bg-teal-50'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span>ค้นหาด่วน</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                  isQuickSearchOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectTab('chat')}
                  className={`relative flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                    activeTab === 'chat'
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>แชท</span>
                  {unreadChatCount > 0 && (
                    <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {unreadChatCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('wallet')}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                    activeTab === 'wallet'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Wallet className="h-4 w-4 shrink-0" />
                  <span>กระเป๋าเงิน</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handleSelectTab('packages')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 ${
                activeTab === 'packages'
                  ? 'bg-amber-50 text-amber-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Crown className="h-4 w-4 shrink-0 text-amber-500" />
              <span>แพ็กเกจ &amp; ยิงแอด</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('favorites')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer xl:px-2.5 xl:text-sm ${
                activeTab === 'favorites'
                  ? 'bg-rose-50 text-rose-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Heart className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">โปรด</span>
              {favoritesCount > 0 && (
                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                  {favoritesCount}
                </span>
              )}
            </button>

            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectTab('mine')}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer lg:text-sm ${
                    activeTab === 'mine'
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <ListChecks className="h-4 w-4 shrink-0" />
                  <span className="hidden xl:inline">ประกาศฉัน</span>
                  {myListingsCount > 0 && (
                    <span className="rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                      {myListingsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectTab('profile')}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer lg:text-sm ${
                    activeTab === 'profile'
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <UserCircle2 className="h-4 w-4 shrink-0" />
                  <span className="hidden xl:inline">ข้อมูลส่วนตัว</span>
                </button>
              </>
            )}
          </nav>

          {/* Right Actions: Language Toggle, Auth & Post */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setUiLang('th')}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${lang === 'th' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                TH
              </button>
              <button
                type="button"
                onClick={() => setUiLang('en')}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${lang === 'en' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                ENG
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer sm:px-3"
            >
              <UserCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              <span className="hidden max-w-[96px] truncate sm:inline xl:max-w-[130px]">
                {currentUser ? currentUser.username : 'เข้าสู่ระบบ'}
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
              onClick={onOpenPostModal}
              className="flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-teal-600/20 transition-all hover:bg-teal-700 cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">ลงประกาศฟรี</span>
              <span className="sm:hidden">ลงประกาศ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (< lg) */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden"
        />
      )}

      {isMoreOpen && (
        <div className="fixed inset-x-3 bottom-[64px] z-50 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setIsMoreOpen(false);
                onOpenQuickSearch();
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-50/70 px-3 py-2 text-xs font-bold text-teal-800 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-teal-600" />
              <span>ค้นหาด่วน</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('packages')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-50/70 px-3 py-2 text-xs font-bold text-amber-800 cursor-pointer"
            >
              <Crown className="h-4 w-4 text-amber-500" />
              <span>แพ็กเกจ &amp; ยิงแอด</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('favorites')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-800 cursor-pointer"
            >
              <Heart className="h-4 w-4 text-rose-500" />
              <span>รายการโปรด ({favoritesCount})</span>
            </button>
            {currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectTab('mine')}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <ListChecks className="h-4 w-4 text-teal-600" />
                  <span>ประกาศฉัน ({myListingsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab('profile')}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <UserCircle2 className="h-4 w-4 text-teal-600" />
                  <span>ข้อมูลส่วนตัว</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => handleSelectTab('home')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'home' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>หน้าแรก</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('browse')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'browse' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>ค้นหาคอนโด</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              onOpenAuthModal();
            } else {
              handleSelectTab('chat');
            }
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'chat' ? 'text-teal-700' : 'text-slate-500'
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
          <span>แชท</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              onOpenAuthModal();
            } else {
              handleSelectTab('wallet');
            }
          }}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            activeTab === 'wallet' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>กระเป๋าเงิน</span>
        </button>

        <button
          type="button"
          onClick={() => setIsMoreOpen((prev) => !prev)}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold cursor-pointer ${
            isMoreOpen ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span>เพิ่มเติม</span>
        </button>
      </nav>
    </>
  );
}

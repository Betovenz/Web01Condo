import { useT } from './i18n/language';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Heart,
  Plus,
  Scale,
  Search,
  SearchX,
  ShieldAlert,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createListing,
  deleteListing,
  fetchListings,
  updateListing,
  type ListingFilters,
} from './api/condoApi';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';
import { ChatEscrowView } from './components/ChatEscrowView';
import { CompareCondosModal } from './components/CompareCondosModal';
import { CondoCard } from './components/CondoCard';
import { CondoDetailModal } from './components/CondoDetailModal';
import {
  FilterBar,
  type ExtraFilters,
  type LifestyleTag,
  type ViewMode,
} from './components/FilterBar';
import { FloatingChatWidget } from './components/FloatingChatWidget';
import { HeroSearch } from './components/HeroSearch';
import { HomeLandingView } from './components/HomeLandingView';
import { MapSplitView } from './components/MapSplitView';
import { MoneyReviewDialog, type MoneyReview } from './components/MoneyReviewDialog';
import { Navbar, type NavTab } from './components/Navbar';
import { AdsView, PackagesView } from './components/PackagesAdsView';
import { PostCondoModal } from './components/PostCondoModal';
import { ProfileView } from './components/ProfileView';
import { SiteFooter } from './components/SiteFooter';
import { WalletView } from './components/WalletView';
import {
  INITIAL_ADS_CAMPAIGNS,
  INITIAL_ADS_TOPUPS,
  INITIAL_ALL_USERS,
  INITIAL_CHAT_THREADS,
  INITIAL_ESCROW_TXS,
  INITIAL_USER,
  INITIAL_WITHDRAW_REQUESTS,
} from './data/platformMock';
import type { CondoFormData, CondoListing } from './types/condo';
import type {
  AdminManagedUser,
  AdsCampaign,
  AdsTopUpRequest,
  ChatThread,
  EscrowTransaction,
  UserProfile,
  UserTier,
  WithdrawRequest,
} from './types/platform';
import { allocateWithdrawal, ESCROW_STATUS, formatEscrowMoney, getWithdrawalBalances, maskBankAccount } from './utils/escrow';
import { listingDraftId, readListingDrafts, removeListingDraft, saveListingDraft, type ListingDraft, type ListingFields } from './utils/listingDrafts';
import { listingQuota } from './utils/seller';
import {
  enrichListingMeta,
  formatBaht,
  formatThaiDate,
  getOwnerToken,
  getSavedFavorites,
  saveFavorites,
} from './utils/format';

const DEFAULT_FILTERS: ListingFilters = {
  type: 'all',
  q: '',
  zone: 'all',
  bedrooms: 'all',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
};

const DEFAULT_EXTRA_FILTERS: ExtraFilters = {
  bathrooms: 'all',
  minArea: 'all',
  floorRange: 'all',
};

function loadPersisted<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const TAG_TO_AMENITY: Partial<Record<LifestyleTag, string>> = {
  pet: 'เลี้ยงสัตว์ได้',
  ev: 'EV Charger',
  closed_kitchen: 'ครัวปิด',
  pool: 'สระว่ายน้ำ',
  fitness: 'ฟิตเนส',
  parking: 'ที่จอดรถ',
  coworking: 'Co-working Space',
  furnished: 'เฟอร์นิเจอร์ครบ',
  washer: 'เครื่องซักผ้า',
  sky_garden: 'สวนลอยฟ้า',
};

function getRouteMode(pathname: string): 'visitor' | 'common' | 'pro' | 'premium' | 'admin' {
  const lower = pathname.toLowerCase();
  if (lower.startsWith('/admin')) return 'admin';
  if (lower.startsWith('/premium')) return 'premium';
  if (lower.startsWith('/pro')) return 'pro';
  if (lower.startsWith('/common')) return 'common';
  return 'premium';
}

function createUserForRoute(mode: 'visitor' | 'common' | 'pro' | 'premium' | 'admin'): UserProfile | null {
  if (mode === 'visitor') return null;
  if (mode === 'admin') {
    return {
      ...INITIAL_USER,
      id: 'user-admin',
      username: 'admin_condohub',
      displayName: 'ผู้ดูแลระบบ (Admin)',
      role: 'admin',
      tier: 'premium',
    };
  }
  try {
    const saved = sessionStorage.getItem(`condohub-seller-${mode}`);
    if (saved) {
      const user = JSON.parse(saved) as UserProfile;
      if (user.role === 'seller' && user.id) return user;
    }
  } catch { /* Start with the sample account if session storage is unavailable. */ }
  const tier: UserTier = mode === 'common' ? 'free' : mode;
  return {
    ...INITIAL_USER,
    id: `user-${mode}`,
    username: mode === 'common' ? 'common_member' : mode === 'pro' ? 'pro_agent' : 'premium_agency',
    displayName:
      mode === 'common'
        ? 'สมาชิกธรรมดา (Common)'
        : mode === 'pro'
          ? 'ผู้ใช้ Pro (นายหน้า)'
          : 'ผู้ใช้ Premium (เอเจนซี่)',
    role: 'seller',
    tier,
  };
}

const sampleSellerIds = new Set(['user-common', 'user-pro', 'user-premium']);
function ownsListing(listing: CondoListing, user: UserProfile | null, browserToken: string) {
  if (!user || user.role !== 'seller') return false;
  return listing.ownerToken === `${browserToken}:${user.id}` || (
    sampleSellerIds.has(user.id) && (listing.ownerToken === browserToken || listing.id === 'condo-101' || listing.id === 'condo-104')
  );
}

function getListingIdFromUrl() {
  return new URL(window.location.href).searchParams.get('condo');
}

type MoneyAction =
  | { kind: 'withdraw'; amount: number; bankName: string; accountNo: string; accountName: string }
  | { kind: 'handover'; threadId: string }
  | { kind: 'dispute'; txId: string; decision: 'release' | 'refund' }
  | { kind: 'approve'; requestId: string };

export function App() {
  const t = useT();
  const [routeMode, setRouteMode] = useState<'visitor' | 'common' | 'pro' | 'premium' | 'admin'>(() =>
    getRouteMode(window.location.pathname)
  );
  const isAdminRoute = routeMode === 'admin';
  const [activeTab, setActiveTab] = useState<NavTab>(() => getListingIdFromUrl() ? 'browse' : 'home');
  const useListingTypography = activeTab === 'home' || activeTab === 'browse' || activeTab === 'mine' || activeTab === 'favorites';
  const [selectedListingId, setSelectedListingId] = useState(getListingIdFromUrl);

  // Platform Mock State (Auth, Chat, Escrow, Wallet, Ads, Admin)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    createUserForRoute(getRouteMode(window.location.pathname))
  );
  const [sellerDrafts, setSellerDrafts] = useState<{ ownerId: string; drafts: ListingDraft[]; error?: boolean } | null>(null);
  const [authIntent, setAuthIntent] = useState<'post' | 'ads' | 'packages' | 'chat' | 'wallet' | null>(null);

  useEffect(() => {
    if (routeMode === 'visitor' || routeMode === 'admin' || currentUser?.role !== 'seller') return;
    try { sessionStorage.setItem(`condohub-seller-${routeMode}`, JSON.stringify(currentUser)); }
    catch { /* The current demo session still works without browser storage. */ }
  }, [routeMode, currentUser]);

  const sellerId = currentUser?.role === 'seller' ? currentUser.id : undefined;
  useEffect(() => {
    if (!sellerId) return;
    let active = true;
    readListingDrafts(sellerId).then((drafts) => {
      if (active) setSellerDrafts({ ownerId: sellerId, drafts });
    }).catch(() => {
      if (active) setSellerDrafts({ ownerId: sellerId, drafts: [], error: true });
    });
    return () => { active = false; };
  }, [sellerId]);

  useEffect(() => {
    const onPopState = () => {
      const nextMode = getRouteMode(window.location.pathname);
      if (nextMode !== routeMode) {
        setRouteMode(nextMode);
        setCurrentUser(createUserForRoute(nextMode));
        setMoneyAction(null);
      }
      setSelectedListingId(getListingIdFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [routeMode]);

  const navigateTo = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setSelectedListingId(null);
    setMoneyAction(null);
    const nextMode = getRouteMode(path);
    setRouteMode(nextMode);
    setCurrentUser(createUserForRoute(nextMode));
    setActiveTab('browse');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const [listings, setListings] = useState<CondoListing[]>([]);
  const [allListings, setAllListings] = useState<CondoListing[]>([]);
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [extraFilters, setExtraFilters] = useState<ExtraFilters>(DEFAULT_EXTRA_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedTags, setSelectedTags] = useState<LifestyleTag[]>([]);
  const [myQuery, setMyQuery] = useState('');
  const [myStatusFilter, setMyStatusFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [myTypeFilter, setMyTypeFilter] = useState<'all' | 'sale' | 'rent'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const listingRequest = useRef(0);

  const [favorites, setFavorites] = useState<string[]>(() => getSavedFavorites());
  const ownerToken = useMemo(() => getOwnerToken(), []);

  const selectedListing = allListings.find((listing) => listing.id === selectedListingId);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<CondoListing | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [moneyAction, setMoneyAction] = useState<MoneyAction | null>(null);
  const [moneyReviewError, setMoneyReviewError] = useState('');

  const [boostOverrides, setBoostOverrides] = useState<
    Record<string, 'spotlight' | 'hot'>
  >({});
  const [boostTargetListingId, setBoostTargetListingId] = useState<string>('');
  const [adsCredits, setAdsCredits] = useState<number>(() =>
    loadPersisted('condohub_ads_credits', 650)
  );
  const [adsCampaigns, setAdsCampaigns] = useState<AdsCampaign[]>(() =>
    loadPersisted('condohub_ads_campaigns', INITIAL_ADS_CAMPAIGNS)
  );
  const [adsTopUps, setAdsTopUps] = useState<AdsTopUpRequest[]>(() =>
    loadPersisted('condohub_ads_topups', INITIAL_ADS_TOPUPS)
  );
  const [adminUsers, setAdminUsers] = useState<AdminManagedUser[]>(() =>
    loadPersisted('condohub_admin_users', INITIAL_ALL_USERS)
  );
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CHAT_THREADS[0].id
  );
  const [escrowTxs, setEscrowTxs] = useState<EscrowTransaction[]>(() =>
    loadPersisted('condohub_escrow_txs', INITIAL_ESCROW_TXS)
  );
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>(() =>
    loadPersisted('condohub_withdraw_requests', INITIAL_WITHDRAW_REQUESTS)
  );
  const withdrawBalances = useMemo(() => getWithdrawalBalances(escrowTxs, withdrawRequests), [escrowTxs, withdrawRequests]);
  const availableToWithdraw = Array.from(withdrawBalances.values()).reduce((total, balance) => total + balance.available, 0);

  const openMoneyReview = (action: MoneyAction) => {
    setMoneyReviewError('');
    setMoneyAction(action);
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem('condohub_ads_credits', JSON.stringify(adsCredits));
      localStorage.setItem('condohub_ads_campaigns', JSON.stringify(adsCampaigns));
      localStorage.setItem('condohub_ads_topups', JSON.stringify(adsTopUps));
      localStorage.setItem('condohub_admin_users', JSON.stringify(adminUsers));
      localStorage.setItem('condohub_escrow_txs', JSON.stringify(escrowTxs));
      localStorage.setItem('condohub_withdraw_requests', JSON.stringify(withdrawRequests));
    } catch {
      // ignore storage quota errors
    }
  }, [adsCredits, adsCampaigns, adsTopUps, adminUsers, escrowTxs, withdrawRequests]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  }, []);

  const navigateToTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
  };

  const loadListings = useCallback(async (currentFilters: ListingFilters) => {
    const request = ++listingRequest.current;
    setIsLoading(true);
    setError('');
    try {
      const [filteredData, fullData] = await Promise.all([
        fetchListings(currentFilters),
        fetchListings({}),
      ]);
      if (request !== listingRequest.current) return;
      const all = fullData.map(enrichListingMeta);
      const byId = new Map(all.map((item) => [item.id, item]));
      setListings(filteredData.map((item, index) => byId.get(item.id) ?? enrichListingMeta(item, index)));
      setAllListings(all);
    } catch (err) {
      if (request === listingRequest.current) setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      if (request === listingRequest.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    ++listingRequest.current;
    setIsLoading(true);
    const timer = setTimeout(() => {
      loadListings(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, loadListings]);

  const openListing = (listing: CondoListing) => {
    const url = new URL(window.location.href);
    const alreadyOpen = url.searchParams.has('condo');
    url.searchParams.set('condo', listing.id);
    if (alreadyOpen) {
      window.history.replaceState(window.history.state, '', url);
    } else {
      window.history.pushState({ ...window.history.state, listingDetail: true }, '', url);
    }
    setSelectedListingId(listing.id);
  };

  const dismissListing = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('condo')) {
      url.searchParams.delete('condo');
      window.history.replaceState({ ...window.history.state, listingDetail: false }, '', url);
    }
    setSelectedListingId(null);
  };

  const closeListing = () => {
    if (window.history.state?.listingDetail) {
      window.history.back();
    } else {
      dismissListing();
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveFavorites(next);
      showToast(exists ? 'นำออกจากรายการโปรดแล้ว' : 'บันทึกไว้ในรายการโปรดแล้ว');
      return next;
    });
  };

  const handleToggleCompare = (listing: CondoListing) => {
    setCompareIds((prev) => {
      if (prev.includes(listing.id)) {
        showToast('นำออกจากการเปรียบเทียบแล้ว');
        return prev.filter((id) => id !== listing.id);
      }
      if (prev.length >= 3) {
        showToast('เปรียบเทียบได้สูงสุด 3 คอนโดเท่านั้น');
        return prev;
      }
      showToast(`เพิ่ม ${listing.projectName} เข้าตารางเปรียบเทียบ (${prev.length + 1}/3)`);
      return [...prev, listing.id];
    });
  };

  const handleShareListing = async (listing: CondoListing) => {
    const shareUrl = new URL('/', window.location.origin);
    shareUrl.searchParams.set('condo', listing.id);
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      showToast(`คัดลอกลิงก์ "${listing.projectName}" แล้ว`);
    } catch {
      showToast('คัดลอกลิงก์ไม่ได้ โปรดลองอีกครั้ง');
    }
  };

  const compareListings = useMemo(
    () => allListings.filter((item) => compareIds.includes(item.id)),
    [allListings, compareIds]
  );

  const handleToggleTag = useCallback((tag: LifestyleTag) => {
    if (tag === 'all') {
      setSelectedTags([]);
      return;
    }
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleResetAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setExtraFilters(DEFAULT_EXTRA_FILTERS);
    setSelectedTags([]);
  }, []);

  // Apply boost overrides + extra filters + multi-tag lifestyle filter + boost sorting
  const applyEnrichmentAndSort = useCallback(
    (items: CondoListing[], { filter = true, prioritizeBoost = true } = {}) => {
      const withBoost = items.map((item) => ({
        ...item,
        boostTier: boostOverrides[item.id] ?? item.boostTier ?? null,
      }));

      const filtered = withBoost.filter((item) => {
        if (!filter) return true;
        if (extraFilters.bathrooms !== 'all') {
          if (item.bathrooms < Number(extraFilters.bathrooms)) return false;
        }
        if (extraFilters.minArea !== 'all') {
          if (item.areaSqm < Number(extraFilters.minArea)) return false;
        }
        if (extraFilters.floorRange !== 'all') {
          if (extraFilters.floorRange === 'low' && item.floor > 10) return false;
          if (extraFilters.floorRange === 'mid' && (item.floor < 11 || item.floor > 20))
            return false;
          if (extraFilters.floorRange === 'high' && item.floor < 21) return false;
        }

        for (const tag of selectedTags) {
          if (tag === 'transit' && (item.transitDistanceMeters ?? 999) > 350) return false;
          if (tag === 'owner' && !item.isOwnerPost) return false;
          if (tag === 'verified' && !item.isVerified) return false;
          const amenity = TAG_TO_AMENITY[tag];
          if (amenity && !item.amenities.includes(amenity)) return false;
        }

        return true;
      });

      if (!prioritizeBoost) return filtered;
      return filtered.sort((a, b) => {
        const score = (t?: 'spotlight' | 'hot' | null) =>
          t === 'spotlight' ? 2 : t === 'hot' ? 1 : 0;
        return score(b.boostTier) - score(a.boostTier);
      });
    },
    [boostOverrides, extraFilters, selectedTags]
  );

  const myListings = useMemo(
    () =>
      applyEnrichmentAndSort(
        allListings.filter((item) => ownsListing(item, currentUser, ownerToken)),
        { filter: false },
      ),
    [allListings, currentUser, ownerToken, applyEnrichmentAndSort]
  );
  const myActiveListings = myListings.filter((item) => item.status === 'active');
  const quota = listingQuota(currentUser?.tier ?? 'free', myActiveListings.length);
  const myDrafts = sellerId === sellerDrafts?.ownerId ? sellerDrafts?.drafts ?? [] : [];
  const draftsReady = Boolean(sellerId && sellerDrafts?.ownerId === sellerId);

  const favoriteListings = useMemo(
    () =>
      applyEnrichmentAndSort(
        allListings.filter((item) => favorites.includes(item.id))
      ),
    [allListings, favorites, applyEnrichmentAndSort]
  );

  const displayedListings = useMemo(() => {
    if (activeTab === 'favorites') return favoriteListings;
    if (activeTab === 'mine') {
      const q = myQuery.trim().toLowerCase();
      return myListings.filter((item) => {
        if (myStatusFilter !== 'all' && item.status !== myStatusFilter) return false;
        if (myTypeFilter !== 'all' && item.type !== myTypeFilter) return false;
        if (q && !item.projectName.toLowerCase().includes(q) && !item.title.toLowerCase().includes(q)) return false;
        return true;
      });
    }
    return applyEnrichmentAndSort(listings, { prioritizeBoost: false });
  }, [activeTab, favoriteListings, myListings, myQuery, myStatusFilter, myTypeFilter, listings, applyEnrichmentAndSort]);

  const handleOpenPostModal = () => {
    if (!sellerId) {
      setAuthIntent('post');
      setIsAuthModalOpen(true);
      return;
    }
    setActiveTab('mine');
    setEditingListing(null);
    setIsPostModalOpen(true);
  };

  const saveSellerDraft = async (fields: ListingFields) => {
    if (!sellerId) throw new Error('กรุณาเข้าสู่ระบบ');
    const listingId = editingListing?.id;
    const draft: ListingDraft = { id: listingDraftId(sellerId, listingId), sellerId, listingId, fields, savedAt: new Date().toISOString() };
    await saveListingDraft(draft);
    setSellerDrafts((previous) => ({ ownerId: sellerId, drafts: [draft, ...(previous?.ownerId === sellerId ? previous.drafts.filter((item) => item.id !== draft.id) : [])] }));
  };

  const clearSellerDraft = async (listingId?: string) => {
    if (!sellerId) return;
    const id = listingDraftId(sellerId, listingId);
    await removeListingDraft(id);
    setSellerDrafts((previous) => previous?.ownerId === sellerId ? { ...previous, drafts: previous.drafts.filter((draft) => draft.id !== id) } : previous);
  };

  const handleCreateOrUpdate = async (data: CondoFormData) => {
    if (!currentUser || !sellerId) throw new Error('เข้าสู่ระบบก่อนเผยแพร่ประกาศ');
    if (editingListing) {
      if (!ownsListing(editingListing, currentUser, ownerToken)) throw new Error('แก้ไขได้เฉพาะประกาศของคุณ');
      await updateListing(editingListing.id, data);
    } else {
      const fresh = await fetchListings();
      const activeCount = fresh.filter((item) => item.status === 'active' && ownsListing(item, currentUser, ownerToken)).length;
      if (listingQuota(currentUser.tier, activeCount).full) throw new Error('โควตาประกาศเต็ม เก็บแบบร่างหรือปิดประกาศเดิมก่อน');
      await createListing({ ...data, ownerToken: `${ownerToken}:${sellerId}` });
    }
    let draftRemoved = true;
    try { await clearSellerDraft(editingListing?.id); } catch { draftRemoved = false; }
    setEditingListing(null);
    setIsPostModalOpen(false);
    setActiveTab('mine');
    await loadListings(filters);
    showToast(draftRemoved ? (editingListing ? 'อัปเดตประกาศแล้ว' : 'เผยแพร่ประกาศแล้ว') : 'บันทึกประกาศแล้ว แต่ล้างแบบร่างในเบราว์เซอร์ไม่สำเร็จ');
  };

  const handleToggleStatus = async (listing: CondoListing) => {
    if (!currentUser || !ownsListing(listing, currentUser, ownerToken)) return;
    const nextStatus = listing.status === 'active' ? 'closed' : 'active';
    if (nextStatus === 'active' && quota.full) {
      showToast('โควตาเต็ม ปิดประกาศอื่นก่อนเปิดประกาศนี้อีกครั้ง');
      return;
    }
    await updateListing(listing.id, { status: nextStatus });
    await loadListings(filters);
    showToast(
      nextStatus === 'closed'
        ? 'อัปเดตสถานะเป็นปิดการขาย/เช่าแล้ว'
        : 'เปิดประกาศใหม่อีกครั้งแล้ว'
    );
  };

  const handleDelete = async (id: string) => {
    if (!myListings.some((listing) => listing.id === id)) return;
    if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้?')) return;
    await deleteListing(id);
    dismissListing();
    await loadListings(filters);
    showToast('ลบประกาศเรียบร้อยแล้ว');
  };

  // Chat & Escrow Handlers
  const handleStartChat = (listing: CondoListing, offerAmount?: number) => {
    if (!currentUser) {
      dismissListing();
      showToast('กรุณาเข้าสู่ระบบ (/Common, /Pro, /Premium) เพื่อทักแชทกับผู้ลงประกาศ');
      setIsAuthModalOpen(true);
      return;
    }
    const existing = chatThreads.find((t) => t.listingId === listing.id);
    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    if (existing) {
      if (offerAmount) {
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  unreadCount: 0,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-${Date.now()}`,
                      sender: 'buyer',
                      senderName: currentUser?.displayName ?? 'ผู้สนใจ',
                      text: `ขอยื่นข้อเสนอราคาที่ ${formatBaht(offerAmount)} ครับ/ค่ะ`,
                      timestamp: nowTime,
                      offerAmount,
                      offerStatus: 'pending',
                    },
                  ],
                }
              : t
          )
        );
      }
      setActiveThreadId(existing.id);
    } else {
      const newThreadId = `thread-${Date.now()}`;
      const newThread: ChatThread = {
        id: newThreadId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingProject: listing.projectName,
        listingPrice: listing.price,
        listingType: listing.type,
        listingImage: listing.images[0],
        buyerName: currentUser?.displayName ?? 'คุณผู้ซื้อ/ผู้เช่า',
        sellerName: listing.contact.name,
        unreadCount: 0,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'buyer',
            senderName: currentUser?.displayName ?? 'ผู้สนใจ',
            text: offerAmount
              ? `สนใจห้อง ${listing.projectName} ขอยื่นข้อเสนอที่ ${formatBaht(offerAmount)} ครับ/ค่ะ`
              : `สวัสดีครับ สนใจห้อง ${listing.projectName} ไม่ทราบว่ายังว่างอยู่ไหมครับ?`,
            timestamp: nowTime,
            offerAmount,
            offerStatus: offerAmount ? 'pending' : undefined,
          },
        ],
      };
      setChatThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThreadId);
    }

    dismissListing();
    setActiveTab('chat');
    showToast(offerAmount ? 'ส่งข้อเสนอเข้าห้องแชทแล้ว' : 'เปิดห้องแชทในเว็บแล้ว');
  };

  const handleBookEscrow = (listing: CondoListing, depositAmount: number) => {
    if (!currentUser) {
      dismissListing();
      showToast('กรุณาเข้าสู่ระบบก่อนจองและชำระเงินผ่านระบบกลาง');
      setIsAuthModalOpen(true);
      return;
    }
    const existing = chatThreads.find((t) => t.listingId === listing.id);
    let targetThreadId = existing?.id;

    if (!targetThreadId) {
      targetThreadId = `thread-${Date.now()}`;
      const newThread: ChatThread = {
        id: targetThreadId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingProject: listing.projectName,
        listingPrice: listing.price,
        listingType: listing.type,
        listingImage: listing.images[0],
        buyerName: currentUser?.displayName ?? 'คุณผู้ซื้อ/ผู้เช่า',
        sellerName: listing.contact.name,
        unreadCount: 0,
        messages: [],
      };
      setChatThreads((prev) => [newThread, ...prev]);
    }

    handlePayEscrow(targetThreadId, depositAmount, listing);
    dismissListing();
    setActiveThreadId(targetThreadId);
    setActiveTab('chat');
  };

  const handleSendMessage = (
    threadId: string,
    text: string,
    offerAmount?: number
  ) => {
    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: currentUser?.role === 'buyer' ? 'buyer' : 'seller',
                  senderName: currentUser?.displayName ?? 'สมาชิก CondoHub',
                  text,
                  timestamp: nowTime,
                  offerAmount,
                  offerStatus: offerAmount ? 'pending' : undefined,
                },
              ],
            }
          : t
      )
    );
  };

  const handlePayEscrow = (
    threadId: string,
    amount: number,
    listingOverride?: CondoListing
  ) => {
    const thread = chatThreads.find((t) => t.id === threadId);
    const tier = currentUser?.tier ?? 'free';
    const feeRate = tier === 'premium' ? 1 : tier === 'pro' ? 2 : 4;
    const feeAmount = Math.round((amount * feeRate) / 100);
    const netAmount = amount - feeAmount;
    const txId = `escrow-${Date.now()}`;

    const newTx: EscrowTransaction = {
      id: txId,
      listingId: listingOverride?.id ?? thread?.listingId ?? 'condo-custom',
      listingTitle:
        listingOverride?.projectName ?? thread?.listingProject ?? 'รายการจองคอนโด',
      listingType: listingOverride?.type ?? thread?.listingType ?? 'rent',
      buyerName: thread?.buyerName ?? 'ผู้ซื้อ/ผู้เช่า',
      sellerName: listingOverride?.contact.name ?? thread?.sellerName ?? 'ผู้ขาย',
      amount,
      feeRate,
      feeAmount,
      netAmount,
      status: 'held',
      createdAt: new Date().toISOString(),
      note: 'ชำระเงินเข้าบัญชีกลางแล้ว พักเงินรอตรวจรับห้อง',
    };

    setEscrowTxs((prev) => [newTx, ...prev]);
    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              escrowTxId: txId,
              messages: [
                ...t.messages,
                {
                  id: `sys-${Date.now()}`,
                  sender: 'system',
                  senderName: 'CondoHub Escrow',
                  text: `ชำระเงิน ${formatBaht(amount)} เข้าบัญชีกลางแล้ว (พักเงินไว้ในระบบจนกว่าจะยืนยันรับห้อง)`,
                  timestamp: nowTime,
                  escrowAction: 'deposit_paid',
                },
              ],
            }
          : t
      )
    );
    showToast(`ชำระเงิน ${formatBaht(amount)} เข้าบัญชีกลางเรียบร้อย`);
  };

  const handleAcceptOffer = (threadId: string, msgId: string) => {
    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setChatThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const targetMsg = t.messages.find((m) => m.id === msgId);
        const amtText = targetMsg?.offerAmount
          ? formatBaht(targetMsg.offerAmount)
          : '';
        return {
          ...t,
          messages: [
            ...t.messages.map((m) =>
              m.id === msgId ? { ...m, offerStatus: 'accepted' as const } : m
            ),
            {
              id: `sys-${Date.now()}`,
              sender: 'system',
              senderName: 'CondoHub E-Contract',
              text: `คู่สัญญาอ่านรายละเอียดสัญญาและตกลงรับข้อเสนอราคา ${amtText} แล้ว — กรุณากดชำระเงินเข้าบัญชีกลาง`,
              timestamp: nowTime,
            },
          ],
        };
      })
    );
    showToast('ตกลงรับข้อเสนอและยืนยันสัญญาแล้ว รอฝ่ายตรงข้ามชำระเงิน');
  };

  const handlePayOfferEscrow = (
    threadId: string,
    msgId: string,
    amount: number
  ) => {
    const thread = chatThreads.find((t) => t.id === threadId);
    const tier = currentUser?.tier ?? 'free';
    const feeRate = tier === 'premium' ? 1 : tier === 'pro' ? 2 : 4;
    const feeAmount = Math.round((amount * feeRate) / 100);
    const netAmount = amount - feeAmount;
    const txId = `escrow-${Date.now()}`;

    const newTx: EscrowTransaction = {
      id: txId,
      listingId: thread?.listingId ?? 'condo-custom',
      listingTitle: thread?.listingProject ?? 'รายการจองคอนโด',
      listingType: thread?.listingType ?? 'rent',
      buyerName: thread?.buyerName ?? 'ผู้ซื้อ/ผู้เช่า',
      sellerName: thread?.sellerName ?? 'ผู้ขาย',
      amount,
      feeRate,
      feeAmount,
      netAmount,
      status: 'held',
      createdAt: new Date().toISOString(),
      note: 'ชำระเงินตามข้อเสนอเข้าบัญชีกลางแล้ว ออกสัญญาและใบเสร็จเรียบร้อย',
    };

    setEscrowTxs((prev) => [newTx, ...prev]);
    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              escrowTxId: txId,
              messages: [
                ...t.messages.map((m) =>
                  m.id === msgId
                    ? { ...m, offerStatus: 'paid' as const, receiptTxId: txId }
                    : m
                ),
                {
                  id: `sys-${Date.now()}`,
                  sender: 'system',
                  senderName: 'CondoHub Escrow',
                  text: `ชำระเงิน ${formatBaht(amount)} เข้าบัญชีกลางสำเร็จ! สามารถกดดูสัญญาฉบับสมบูรณ์และใบเสร็จได้จากข้อเสนอข้างต้น`,
                  timestamp: nowTime,
                  escrowAction: 'deposit_paid',
                },
              ],
            }
          : t
      )
    );
    showToast(`ชำระเงิน ${formatBaht(amount)} สำเร็จ ออกสัญญาและใบเสร็จแล้ว`);
  };

  const handleConfirmHandover = (threadId: string) => {
    const thread = chatThreads.find((t) => t.id === threadId);
    const tx = escrowTxs.find((item) => item.id === thread?.escrowTxId);
    if (!currentUser || !tx || tx.status !== 'held') return false;
    const decision = { action: 'release' as const, by: currentUser.displayName, at: new Date().toISOString() };

    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === thread?.escrowTxId && tx.status === 'held'
          ? {
              ...tx,
              status: 'available',
              decision,
              note: 'ผู้ซื้อ/ผู้เช่ายืนยันรับห้องแล้ว เงินพร้อมให้ผู้ขายถอน',
            }
          : tx
      )
    );

    const nowTime = new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `sys-${Date.now()}`,
                  sender: 'system',
                  senderName: 'CondoHub Escrow',
                  text: 'ยืนยันการส่งมอบห้องเรียบร้อย! เงินถูกปลดล็อกเข้ากระเป๋าเงินดีล (พร้อมถอนแล้ว)',
                  timestamp: nowTime,
                  escrowAction: 'handover_confirmed',
                },
              ],
            }
          : t
      )
    );
    showToast('ปลดล็อกเงินเข้ากระเป๋าพร้อมถอนเรียบร้อยแล้ว');
    return true;
  };

  const handleOpenDispute = (threadId: string) => {
    const thread = chatThreads.find((t) => t.id === threadId);
    if (!currentUser || !escrowTxs.some((tx) => tx.id === thread?.escrowTxId && tx.status === 'held')) return;

    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === thread?.escrowTxId && tx.status === 'held'
          ? {
              ...tx,
              status: 'disputed',
              note: 'ผู้ซื้อ/ผู้เช่าเปิดข้อพิพาทจากห้องแชท รอ Admin ตรวจสอบ',
            }
          : tx
      )
    );
    showToast('เปิดข้อพิพาทแล้ว Admin จะตรวจสอบประวัติแชทให้ทันที');
  };

  // Wallet & Withdraw
  const handleRequestWithdraw = ({ amount, bankName, accountNo, accountName }: Extract<MoneyAction, { kind: 'withdraw' }>) => {
    if (!currentUser || !bankName.trim() || !accountName.trim() || !/^\d{6,20}$/.test(accountNo.replace(/[\s-]/g, ''))) return false;
    const allocations = allocateWithdrawal(escrowTxs, withdrawRequests, amount);
    if (!allocations) return false;
    const newReq: WithdrawRequest = {
      id: `wd-${crypto.randomUUID()}`,
      requestedBy: currentUser.id,
      sellerName: currentUser.displayName,
      bankName,
      accountNo,
      accountName,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      allocations,
    };
    setWithdrawRequests((prev) => {
      const currentAllocations = allocateWithdrawal(escrowTxs, prev, amount);
      return currentAllocations ? [{ ...newReq, allocations: currentAllocations }, ...prev] : prev;
    });
    showToast(`ส่งคำขอถอนเงิน ${formatEscrowMoney(amount)} แล้ว · รออนุมัติ`);
    return true;
  };

  // Packages & Ads
  const handleUpgradeTier = (tier: UserTier) => {
    if (!sellerId) { setAuthIntent('packages'); setIsAuthModalOpen(true); return; }
    const targetQuota = listingQuota(tier, myActiveListings.length);
    if (targetQuota.remaining !== null && myActiveListings.length > targetQuota.plan.maxListings) {
      showToast('ปิดประกาศให้เหลือไม่เกินโควตาแพ็กเกจที่ต้องการก่อนเปลี่ยน');
      return;
    }
    setCurrentUser((user) => user ? { ...user, tier } : user);
    showToast(
      `เปลี่ยนเป็นแพ็กเกจ ${tier === 'free' ? 'Free' : tier.toUpperCase()} ในเดโมแล้ว`
    );
  };

  const handleTopUpCredits = (amount: number) => {
    const nextTopUp: AdsTopUpRequest = {
      id: `TOPUP-${Date.now().toString().slice(-5)}`,
      username: currentUser?.username ?? 'member',
      displayName: currentUser?.displayName ?? 'สมาชิก CondoHub',
      amountBaht: amount,
      credits: amount,
      paymentMethod: 'QR PromptPay',
      slipRef: `PP-${Date.now().toString().slice(-8)}`,
      status: 'approved',
      createdAt: new Date().toISOString(),
      note: 'เติมเครดิตผ่าน QR PromptPay บนเว็บสำเร็จ',
    };
    setAdsTopUps((prev) => [nextTopUp, ...prev]);
    setAdsCredits((prev) => prev + amount);
    if (currentUser) {
      setAdminUsers((prev) =>
        prev.map((u) =>
          u.username === currentUser.username
            ? { ...u, adsCredits: u.adsCredits + amount }
            : u
        )
      );
    }
    showToast(`เติม ${amount.toLocaleString()} Ads Credit สำเร็จ (บันทึกประวัติแล้ว)`);
  };

  const handleApproveAdsTopUp = (id: string) => {
    const target = adsTopUps.find((t) => t.id === id);
    setAdsTopUps((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'approved', note: 'Admin อนุมัติสลิปและเติมเครดิตสำเร็จ' }
          : t
      )
    );
    if (target) {
      setAdsCredits((prev) => prev + target.credits);
      setAdminUsers((prev) =>
        prev.map((u) =>
          u.username === target.username
            ? { ...u, adsCredits: u.adsCredits + target.credits }
            : u
        )
      );
      showToast(`อนุมัติเติม ${target.credits.toLocaleString()} เครดิตให้ @${target.username} แล้ว`);
    }
  };

  const handleRejectAdsTopUp = (id: string) => {
    setAdsTopUps((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'rejected', note: 'ปฏิเสธรายการ: ไม่พบยอดโอนตามสลิป' }
          : t
      )
    );
    showToast(`ปฏิเสธคำขอเติมแอด ${id} แล้ว`);
  };

  const handleUpdateUserCredits = (
    userId: string,
    newCredits: number,
    reason: string
  ) => {
    const target = adminUsers.find((u) => u.id === userId);
    const prevCredits = target?.adsCredits ?? 0;
    const diff = newCredits - prevCredits;
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, adsCredits: newCredits } : u))
    );
    if (target && currentUser && target.username === currentUser.username) {
      setAdsCredits(newCredits);
    }
    if (target) {
      const adjRecord: AdsTopUpRequest = {
        id: `ADJ-${Date.now().toString().slice(-5)}`,
        username: target.username,
        displayName: target.displayName,
        amountBaht: Math.max(0, diff),
        credits: diff,
        paymentMethod: 'Bank Transfer',
        slipRef: 'ADMIN-EDIT',
        status: 'approved',
        createdAt: new Date().toISOString(),
        note: `Admin ปรับยอดเครดิต (${prevCredits.toLocaleString()} → ${newCredits.toLocaleString()}): ${reason}`,
      };
      setAdsTopUps((prev) => [adjRecord, ...prev]);
    }
    showToast(
      `อัปเดตเครดิตแอดของ @${target?.username ?? userId} เป็น ${newCredits.toLocaleString()} เครดิต (${reason})`
    );
  };

  const handleResetUserPassword = (userId: string, newPassword: string) => {
    const target = adminUsers.find((u) => u.id === userId);
    setAdminUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, passwordUpdatedAt: new Date().toISOString() }
          : u
      )
    );
    showToast(
      `เปลี่ยนรหัสผ่านให้ @${target?.username ?? userId} (${newPassword}) เรียบร้อยแล้ว`
    );
  };

  const handleLaunchBoost = (
    listingId: string,
    packageType: 'spotlight' | 'hot',
    days: number,
    costCredits: number
  ) => {
    const target = myActiveListings.find((listing) => listing.id === listingId);
    if (!target) { showToast('เลือกประกาศของคุณที่เปิดอยู่ก่อนโปรโมต'); return; }
    if (adsCredits < costCredits) {
      showToast('Ads Credit ไม่เพียงพอ กรุณาเติมเครดิตก่อนครับ');
      return;
    }
    setAdsCredits((prev) => prev - costCredits);
    setBoostOverrides((prev) => ({ ...prev, [listingId]: packageType }));
    setAdsCampaigns((prev) => [
      {
        id: `ad-${Date.now()}`,
        listingId,
        listingTitle: target?.title ?? 'คอนโดโปรโมท',
        packageType,
        days,
        costCredits,
        impressions: 320,
        clicks: 24,
        leads: 2,
        status: 'active',
        startedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    showToast(`ยิงแอด ${packageType.toUpperCase()} นาน ${days} วัน เรียบร้อยแล้ว!`);
  };

  // Admin Handlers
  const handleApproveWithdraw = (id: string) => {
    if (currentUser?.role !== 'admin' || !withdrawRequests.some((request) => request.id === id && request.status === 'pending')) return false;
    const approvedAt = new Date().toISOString();
    setWithdrawRequests((prev) =>
      prev.map((w) =>
        w.id === id && w.status === 'pending'
          ? { ...w, status: 'approved', approvedAt, approvedBy: currentUser.displayName }
          : w
      )
    );
    showToast('บันทึกการอนุมัติคำขอถอนเงินแล้ว');
    return true;
  };

  const handleResolveDispute = (txId: string, decision: 'release' | 'refund') => {
    if (currentUser?.role !== 'admin' || !escrowTxs.some((tx) => tx.id === txId && tx.status === 'disputed')) return false;
    const resolution = { action: decision, by: currentUser.displayName, at: new Date().toISOString() };
    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === txId && tx.status === 'disputed'
          ? {
              ...tx,
              status: decision === 'release' ? 'available' : 'refunded',
              decision: resolution,
              note:
                decision === 'release'
                  ? 'Admin ตัดสินปล่อยเงินให้ผู้ขายแล้ว'
                  : 'Admin ตัดสินคืนเงินให้ผู้ซื้อแล้ว',
            }
          : tx
      )
    );
    showToast(
      decision === 'release'
        ? 'ตัดสินปล่อยเงินให้ผู้ขายแล้ว'
        : 'ตัดสินคืนเงินให้ผู้ซื้อแล้ว'
    );
    return true;
  };

  const getMoneyReview = (): MoneyReview | null => {
    if (!moneyAction) return null;
    if (moneyAction.kind === 'withdraw') {
      const { amount, bankName, accountNo, accountName } = moneyAction;
      return {
        title: 'ทบทวนคำขอถอนเงิน', amount, amountLabel: 'ยอดที่จะขอถอน',
        fields: [
          { label: 'ธนาคาร', value: bankName },
          { label: 'บัญชีปลายทาง', value: maskBankAccount(accountNo) },
          { label: 'ชื่อบัญชี', value: accountName },
          { label: 'ยอดพร้อมถอนหลังส่ง', value: formatEscrowMoney(Math.max(0, availableToWithdraw - amount)) },
        ],
        consequence: 'ระบบจะกันเฉพาะยอดที่ขอถอนและตั้งสถานะเป็นรออนุมัติ ยอดส่วนที่เหลือยังถอนต่อได้',
        confirmLabel: 'ยืนยันส่งคำขอถอน',
      };
    }
    if (moneyAction.kind === 'approve') {
      const request = withdrawRequests.find((item) => item.id === moneyAction.requestId);
      if (!request) return null;
      return {
        title: 'ทบทวนการอนุมัติถอนเงิน', amount: request.amount, amountLabel: 'ยอดที่ขอถอน',
        fields: [
          { label: 'ผู้ขอถอน', value: request.sellerName },
          { label: 'ธนาคาร', value: request.bankName },
          { label: 'บัญชีปลายทาง', value: maskBankAccount(request.accountNo) },
          { label: 'ชื่อบัญชี', value: request.accountName },
          { label: 'สถานะปัจจุบัน', value: t(request.status === 'pending' ? 'รออนุมัติ' : 'อนุมัติแล้ว') },
        ],
        consequence: 'ตรวจชื่อผู้ขอถอนและบัญชีปลายทางก่อนยืนยัน การอนุมัติจะบันทึกชื่อผู้ดูแลและเวลาในเดโม',
        confirmLabel: 'ยืนยันอนุมัติถอนเงิน',
      };
    }
    const txId = moneyAction.kind === 'dispute' ? moneyAction.txId : chatThreads.find((thread) => thread.id === moneyAction.threadId)?.escrowTxId;
    const tx = escrowTxs.find((item) => item.id === txId);
    if (!tx) return null;
    const refund = moneyAction.kind === 'dispute' && moneyAction.decision === 'refund';
    return {
      title: refund ? 'ทบทวนการคืนเงินให้ผู้ซื้อ' : 'ทบทวนการปล่อยเงินให้ผู้ขาย',
      amount: refund ? tx.amount : tx.netAmount,
      amountLabel: refund ? 'ยอดคืนเต็มจำนวน' : 'ยอดสุทธิที่ผู้ขายจะถอนได้',
      fields: [
        { label: 'ดีล', value: tx.listingTitle },
        { label: 'ผู้รับ', value: refund ? tx.buyerName : tx.sellerName },
        { label: 'ยอดชำระรวม', value: formatEscrowMoney(tx.amount) },
        ...(!refund ? [{ label: 'ค่าธรรมเนียม', value: formatEscrowMoney(tx.feeAmount) }] : []),
        { label: 'สถานะปัจจุบัน', value: t(ESCROW_STATUS[tx.status].label) },
        ...(moneyAction.kind === 'dispute' && tx.note ? [{ label: 'เหตุผลข้อพิพาท', value: tx.note }] : []),
      ],
      consequence: refund
        ? 'ยอดเต็มจะคืนให้ผู้ซื้อในเดโม ผู้ขายจะไม่มียอดพร้อมถอนจากดีลนี้'
        : moneyAction.kind === 'handover'
          ? 'ยืนยันเมื่อรับห้องและตรวจเรียบร้อยแล้ว ยอดสุทธิจะพร้อมให้ผู้ขายถอนใน Wallet'
          : 'เมื่อยืนยัน ดีลนี้จะออกจากคิวข้อพิพาทและยอดสุทธิจะพร้อมให้ผู้ขายถอน',
      confirmLabel: refund ? 'ยืนยันคืนเงิน' : 'ยืนยันปล่อยเงิน',
    };
  };

  const confirmMoneyReview = () => {
    if (!moneyAction) return;
    let saved: boolean;
    switch (moneyAction.kind) {
      case 'withdraw': saved = handleRequestWithdraw(moneyAction); break;
      case 'handover': saved = handleConfirmHandover(moneyAction.threadId); break;
      case 'dispute': saved = handleResolveDispute(moneyAction.txId, moneyAction.decision); break;
      case 'approve': saved = handleApproveWithdraw(moneyAction.requestId); break;
    }
    if (saved) setMoneyAction(null);
    else setMoneyReviewError('ทำรายการไม่ได้ โปรดย้อนกลับไปตรวจสอบยอด บัญชี หรือสถานะล่าสุด');
  };

  const review = getMoneyReview();
  const moneyReviewDialog = review && (
    <MoneyReviewDialog review={review} error={moneyReviewError} onCancel={() => setMoneyAction(null)} onConfirm={confirmMoneyReview} />
  );
  const reviewHandover = (threadId: string) => openMoneyReview({ kind: 'handover', threadId });

  const unreadChatCount = chatThreads.reduce((s, t) => s + t.unreadCount, 0);

  if (isAdminRoute) {
    return (
      <div className="listing-typography min-h-screen bg-page text-slate-900 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-brand-900 bg-brand-950 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">
                  CondoHub <span className="text-brand-200">Admin</span>
                </span>
                <span className="block text-[10px] text-slate-400">
                  {t("ระบบหลังบ้านผู้ดูแลระบบ (/admin)")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("กลับหน้าเว็บหลัก")}
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <AdminDashboardView
            listings={applyEnrichmentAndSort(allListings)}
            escrowTxs={escrowTxs}
            withdrawRequests={withdrawRequests}
            campaigns={adsCampaigns}
            adsTopUps={adsTopUps}
            users={adminUsers}
            onApproveWithdraw={(requestId) => openMoneyReview({ kind: 'approve', requestId })}
            onResolveDispute={(txId, decision) => openMoneyReview({ kind: 'dispute', txId, decision })}
            onApproveAdsTopUp={handleApproveAdsTopUp}
            onRejectAdsTopUp={handleRejectAdsTopUp}
            onResetUserPassword={handleResetUserPassword}
            onUpdateUserCredits={handleUpdateUserCredits}
          />
        </main>

        {moneyReviewDialog}

        <p role="status" className="sr-only">{toast && t(toast)}</p>
        {toast && (
          <div aria-hidden="true" className="fixed inset-x-3 bottom-5 z-50 flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl sm:left-auto sm:right-5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{t(toast)}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="site-top" tabIndex={-1} className="flex min-h-screen flex-col bg-page pb-[calc(3.5rem+env(safe-area-inset-bottom))] text-slate-900 lg:pb-0">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-slate-950 focus:px-4 focus:py-3 focus:font-bold focus:text-white">{t('ข้ามไปยังเนื้อหาหลัก')}</a>
      <Navbar
        activeTab={activeTab}
        onChangeTab={navigateToTab}
        onQuickSearch={(patch, lifestyle = 'all') => {
          setFilters({ ...DEFAULT_FILTERS, ...patch });
          setExtraFilters(DEFAULT_EXTRA_FILTERS);
          setSelectedTags(lifestyle === 'all' ? [] : [lifestyle]);
          navigateToTab('browse');
          showToast('กรองคอนโดตามตัวเลือกค้นหาด่วนแล้ว');
        }}
        onOpenPostModal={handleOpenPostModal}
        onOpenAuthModal={() => {
          if (activeTab === 'chat' || activeTab === 'wallet') setAuthIntent(activeTab);
          setIsAuthModalOpen(true);
        }}
        favoritesCount={favoriteListings.length}
        myListingsCount={myListings.length}
        unreadChatCount={unreadChatCount}
        currentUser={currentUser}
      />

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      {activeTab === 'home' && (
        <HeroSearch
          variant={1}
          searchQuery={filters.q || ''}
          listingType={filters.type || 'all'}
          onSearch={(q, type) => {
            setFilters({ ...DEFAULT_FILTERS, q, type });
            setExtraFilters(DEFAULT_EXTRA_FILTERS);
            setSelectedTags([]);
            navigateToTab('browse');
          }}
        />
      )}

      <div className={`mx-auto w-full max-w-7xl flex-1 ${activeTab === 'chat' ? 'px-0 py-0 sm:px-6 sm:py-3 lg:px-8' : activeTab === 'browse' ? 'px-4 pb-8 pt-5 sm:px-6 sm:pt-8 lg:px-8' : 'px-4 py-8 sm:px-6 lg:px-8'} ${useListingTypography ? 'listing-typography typography-card-refined' : ''}`}>
        {activeTab === 'home' && (
          <HomeLandingView
            listings={applyEnrichmentAndSort(allListings, { filter: false })}
            favorites={favorites}
            compareIds={compareIds}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onShare={handleShareListing}
            onQuickChat={(item) => handleStartChat(item)}
            onSelectCondo={openListing}
            onGoToSearch={(patch, tag) => {
              handleResetAllFilters();
              if (patch) setFilters((prev) => ({ ...prev, ...patch }));
              if (tag && tag !== 'all') setSelectedTags([tag]);
              navigateToTab('browse');
            }}
            onOpenPackages={() => navigateToTab('packages')}
            onOpenAds={() => navigateToTab('ads')}
            onOpenPostModal={handleOpenPostModal}
          />
        )}
        {!currentUser && (activeTab === 'chat' || activeTab === 'wallet') && (
          <section className="listing-typography space-y-3 rounded-2xl border border-brand-200 bg-white p-4 sm:p-6">
            <h1 className="text-2xl font-bold">{t(activeTab === 'chat' ? 'แชท' : 'กระเป๋าเงิน')}</h1>
            <p className="listing-copy text-slate-700">{t(activeTab === 'chat' ? 'เลือกบัญชีตัวอย่างเพื่อเปิดแชทและทดลองส่งข้อความ' : 'เลือกบัญชีตัวอย่างเพื่อดูยอดเงิน รายการดีล และเครดิตโฆษณา')}</p>
            <button type="button" className="min-h-11 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white hover:bg-brand-800" onClick={() => {
              setAuthIntent(activeTab);
              setIsAuthModalOpen(true);
            }}>{t('หน้าตัวอย่างแต่ละแพ็คเกต')}</button>
          </section>
        )}

        {activeTab === 'chat' && currentUser && (
          <ChatEscrowView
            threads={chatThreads}
            activeThreadId={activeThreadId}
            escrowTxs={escrowTxs}
            onSelectThread={(id) => {
              setActiveThreadId(id);
              setChatThreads((prev) =>
                prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
              );
            }}
            onSendMessage={handleSendMessage}
            onPayEscrow={(threadId, amount) => handlePayEscrow(threadId, amount)}
            onAcceptOffer={handleAcceptOffer}
            onPayOfferEscrow={handlePayOfferEscrow}
            onConfirmHandover={reviewHandover}
            onOpenDispute={handleOpenDispute}
          />
        )}

        {activeTab === 'wallet' && currentUser && (
          <WalletView key={currentUser.id}
            currentAccount={currentUser}
            escrowTxs={escrowTxs}
            withdrawRequests={withdrawRequests}
            adsTopUps={adsTopUps}
            adsCredits={adsCredits}
            defaultBank={currentUser?.bankAccount}
            onRequestWithdraw={(amount, bankName, accountNo, accountName) => openMoneyReview({ kind: 'withdraw', amount, bankName, accountNo, accountName })}
            onTopUpAdsCredits={handleTopUpCredits}
          />
        )}

        {activeTab === 'packages' && (
          <PackagesView
            currentTier={currentUser?.tier ?? 'free'}
            activeCount={myActiveListings.length}
            signedIn={Boolean(sellerId)}
            showDemoPromotion={routeMode !== 'visitor'}
            onUpgradeTier={handleUpgradeTier}
            onOpenAds={() => setActiveTab('ads')}
          />
        )}

        {activeTab === 'ads' && (
          <AdsView
            key={boostTargetListingId || 'ads'}
            adsCredits={adsCredits}
            listings={myActiveListings}
            campaigns={adsCampaigns.filter((campaign) => myListings.some((listing) => listing.id === campaign.listingId))}
            initialListingId={boostTargetListingId}
            signedIn={Boolean(sellerId)}
            onOpenPackages={() => setActiveTab('packages')}
            onSignIn={() => { setAuthIntent('ads'); setIsAuthModalOpen(true); }}
            onTopUpCredits={handleTopUpCredits}
            onLaunchBoost={handleLaunchBoost}
          />
        )}

        {activeTab === 'profile' && currentUser && (
          <ProfileView
            key={currentUser.id}
            user={currentUser}
            myListingsCount={myActiveListings.length}
            listings={myActiveListings}
            onSaveProfile={setCurrentUser}
            onGoToPackages={() => setActiveTab('packages')}
            onGoToWallet={() => setActiveTab('wallet')}
            onGoToListings={() => navigateToTab('mine')}
          />
        )}

        {(activeTab === 'browse' || activeTab === 'favorites' || activeTab === 'mine') && (
          <>
            {activeTab === 'browse' && (
              <div className="mb-4 space-y-3">
                <h1 className="text-xl font-bold text-slate-950 sm:text-2xl">{t("ค้นหาคอนโด")}</h1>
                <FilterBar
                  filters={filters}
                  onChange={setFilters}
                  extraFilters={extraFilters}
                  onChangeExtraFilters={setExtraFilters}
                  onReset={handleResetAllFilters}
                  resultCount={displayedListings.length}
                  isLoading={isLoading}
                  hasError={Boolean(error)}
                  viewMode={viewMode}
                  onChangeViewMode={setViewMode}
                  selectedTags={selectedTags}
                  onToggleTag={handleToggleTag}
                  onClearTags={() => setSelectedTags([])}
                  onSaveAlert={() =>
                    showToast('บันทึกการแจ้งเตือนทำเลนี้แล้ว (จะแจ้งเตือนเมื่อมีห้องใหม่)')
                  }
                />
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{t("รายการโปรดของคุณ")}</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    {t("คอนโดที่คุณกดถูกใจไว้ (")}{favoriteListings.length}{t(" รายการ)")}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'mine' && (
              <section className="listing-typography mb-6 space-y-4" aria-label={t("โควตาและแบบร่าง")}>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{t("ประกาศของฉัน")}</h1>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4">
                  <div>
                    <p className="listing-secondary text-brand-900">{quota.plan.name}</p>
                    <p className="listing-copy font-bold text-brand-950">{isLoading ? t("กำลังตรวจโควตา…") : quota.summary}</p>
                    {!isLoading && <p className="listing-secondary mt-1 text-slate-700">{quota.full ? t("โควตาเต็ม ยังบันทึกแบบร่างได้") : quota.remaining === null ? t("เปิดประกาศเพิ่มได้") : t("เปิดเพิ่มได้อีก {v0} ประกาศ", { v0: quota.remaining })}{t(" · แบบร่างและประกาศที่ปิดไม่นับโควตา")}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={handleOpenPostModal} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-800 px-3 py-2 text-sm font-bold text-white hover:bg-brand-900">
                      <Plus aria-hidden="true" size={16} /> {myDrafts.some((draft) => !draft.listingId) ? t("ทำแบบร่างต่อ") : quota.full ? t("สร้างแบบร่าง") : t("ลงประกาศใหม่")}
                    </button>
                    <button type="button" onClick={() => setActiveTab('packages')} className="min-h-11 rounded-xl border border-brand-300 bg-white px-3 py-2 text-sm font-semibold text-brand-900">{t("ดูแพ็กเกจ")}</button>
                  </div>
                </div>
                {myDrafts.length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
                    <h2 className="listing-copy font-bold">{t("แบบร่าง (")}{myDrafts.length})</h2>
                    <p className="listing-secondary text-slate-600">{t("บันทึกบนเบราว์เซอร์นี้และยังไม่เผยแพร่")}</p>
                    {myDrafts.map((draft) => (
                      <div key={draft.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                        <div className="min-w-0">
                          <p className="listing-secondary font-semibold">{draft.fields.title || draft.fields.projectName || t("แบบร่างไม่มีชื่อ")}</p>
                          <p className="text-xs text-slate-600">{draft.listingId ? t("แบบร่างแก้ไข") : t("ประกาศใหม่")} · {formatThaiDate(draft.savedAt)}</p>
                        </div>
                        <button type="button" onClick={() => {
                          const original = myListings.find((listing) => listing.id === draft.listingId);
                          if (draft.listingId && !original) { showToast('ไม่พบประกาศต้นฉบับของแบบร่าง'); return; }
                          setEditingListing(original ?? null);
                          setIsPostModalOpen(true);
                        }} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-brand-900">{t("เปิดแบบร่าง")}</button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Search & Status/Type Filter Bar (Design 3) */}
                <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      type="text"
                      value={myQuery}
                      onChange={(e) => setMyQuery(e.target.value)}
                      placeholder={t("ค้นหาชื่อโครงการหรือประกาศของฉัน...")}
                      aria-label={t("ค้นหาประกาศของฉัน")}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['all', 'active', 'closed'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        aria-pressed={myStatusFilter === status}
                        onClick={() => setMyStatusFilter(status)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                          myStatusFilter === status ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {status === 'all' ? t("ทุกสถานะ") : status === 'active' ? t("เปิดอยู่") : t("ปิดแล้ว")}
                      </button>
                    ))}
                    {(['all', 'sale', 'rent'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={myTypeFilter === type}
                        onClick={() => setMyTypeFilter(type)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                          myTypeFilter === type ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {type === 'all' ? t("ขาย+เช่า") : type === 'sale' ? t("ขาย") : t("เช่า")}
                      </button>
                    ))}
                    <span className="ml-auto text-xs font-semibold text-slate-500">
                      {displayedListings.length} / {myListings.length} {t("รายการ")}
                    </span>
                  </div>
                </div>
              </section>
            )}

            {error && (
              <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
                <p>{error}</p>
                <button type="button" onClick={() => loadListings(filters)} className="min-h-11 rounded-lg border border-rose-300 bg-white px-3 font-semibold hover:bg-rose-100">{t("ลองอีกครั้ง")}</button>
              </div>
            )}

            {error ? null : isLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-slate-200" />
                    <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            ) : displayedListings.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  {activeTab === 'favorites' ? (
                    <Heart className="h-7 w-7" />
                  ) : activeTab === 'mine' ? (
                    <Building2 className="h-7 w-7" />
                  ) : (
                    <SearchX className="h-7 w-7" />
                  )}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {activeTab === 'favorites'
                    ? t("ยังไม่มีรายการโปรด")
                    : activeTab === 'mine'
                      ? t("คุณยังไม่ได้ลงประกาศคอนโด")
                      : t("ไม่พบประกาศที่ตรงกับเงื่อนไข")}
                </h3>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  {activeTab === 'favorites'
                    ? t("กดปุ่มหัวใจบนการ์ดคอนโดที่สนใจ เพื่อเก็บไว้เปรียบเทียบภายหลัง")
                    : activeTab === 'mine'
                      ? t("เริ่มต้นลงประกาศขายหรือปล่อยเช่าคอนโดของคุณได้ฟรีในไม่กี่ขั้นตอน")
                      : t("ลองปรับคำค้นหา ทำเล หรือช่วงราคาใหม่อีกครั้ง")}
                </p>
                {activeTab === 'mine' ? (
                  <button
                    type="button"
                    onClick={handleOpenPostModal}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {t("ลงประกาศแรกของคุณ")}
                  </button>
                ) : activeTab === 'browse' ? (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="mt-5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {t("แสดงประกาศทั้งหมด")}
                  </button>
                ) : null}
              </div>
            ) : activeTab === 'browse' && viewMode === 'map' ? (
              <MapSplitView
                listings={displayedListings}
                favorites={favorites}
                compareIds={compareIds}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onShare={handleShareListing}
                onQuickChat={(item) => handleStartChat(item)}
                onSelect={openListing}
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {displayedListings.map((listing) => (
                  <CondoCard
                    emphasizeTitle
                    key={listing.id}
                    listing={listing}
                    isFavorite={favorites.includes(listing.id)}
                    isCompared={compareIds.includes(listing.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCompare={handleToggleCompare}
                    onShare={handleShareListing}
                    onQuickChat={(item) => handleStartChat(item)}
                    onEditListing={activeTab === 'mine' ? (item) => {
                      setEditingListing(item);
                      setIsPostModalOpen(true);
                    } : undefined}
                    onChangeListingStatus={activeTab === 'mine' ? (item) => {
                      void handleToggleStatus(item).catch(() => showToast('อัปเดตสถานะประกาศไม่สำเร็จ'));
                    } : undefined}
                    onBoostListing={activeTab === 'mine' && listing.status === 'active' ? (item) => {
                      setBoostTargetListingId(item.id);
                      setActiveTab('ads');
                    } : undefined}
                    onSelect={openListing}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
      </main>

      <SiteFooter
        onApplyFilter={(patch, lifestyle = 'all') => {
          setFilters({ ...DEFAULT_FILTERS, ...patch });
          setExtraFilters(DEFAULT_EXTRA_FILTERS);
          setSelectedTags(lifestyle === 'all' ? [] : [lifestyle]);
          navigateToTab('browse');
        }}
        onChangeTab={navigateToTab}
      />

      {/* Detail Modal */}
      {selectedListing && (
        <CondoDetailModal
          key={selectedListing.id}
          listing={selectedListing}
          isFavorite={favorites.includes(selectedListing.id)}
          isOwner={ownsListing(selectedListing, currentUser, ownerToken)}
          onClose={closeListing}
          onToggleFavorite={handleToggleFavorite}
          onEdit={(item) => {
            dismissListing();
            setEditingListing(item);
            setIsPostModalOpen(true);
          }}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
          onStartChat={handleStartChat}
          onBookEscrow={handleBookEscrow}
          onBoostListing={() => {
            setBoostTargetListingId(selectedListing.id);
            dismissListing();
            setActiveTab('ads');
          }}
        />
      )}

      {/* Post / Edit Modal */}
      {isPostModalOpen && draftsReady && sellerId && (
        <PostCondoModal
          key={listingDraftId(sellerId, editingListing?.id)}
          initialData={editingListing}
          draft={myDrafts.find((draft) => draft.id === listingDraftId(sellerId, editingListing?.id))}
          quotaText={quota.summary}
          canPublish={Boolean(editingListing) || (!isLoading && !error && !quota.full)}
          imageLimit={currentUser?.tier === 'free' ? 5 : 6}
          onSaveDraft={saveSellerDraft}
          onClose={() => {
            setIsPostModalOpen(false);
            setEditingListing(null);
          }}
          onSubmit={handleCreateOrUpdate}
        />
      )}

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <AuthModal
          activePath={window.location.pathname}
          onClose={() => { setIsAuthModalOpen(false); setAuthIntent(null); }}
          onNavigateRoute={(path) => {
            if (!authIntent && getRouteMode(path) === routeMode) return;
            navigateTo(path);
            if (getRouteMode(path) === 'admin') return;
            if (authIntent === 'post') {
              setActiveTab('mine');
              setEditingListing(null);
              setIsPostModalOpen(true);
            } else if (authIntent) navigateToTab(authIntent);
          }}
        />
      )}

      {/* Floating Compare Bar (up to 3 condos) */}
      {compareListings.length > 0 && (
        <div className="fixed bottom-[68px] left-3 z-30 flex items-center gap-2 rounded-2xl border border-amber-300 bg-slate-900 px-3.5 py-2.5 text-white shadow-2xl lg:bottom-5 lg:left-5 lg:z-40">
          <Scale className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="text-xs font-bold">
            {t("เปรียบเทียบ (")}{compareListings.length}/3)
          </span>
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="rounded-xl bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            {t("ดูตาราง")}
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            {t("ล้าง")}
          </button>
        </div>
      )}

      {/* Compare Modal */}
      {isCompareOpen && compareListings.length > 0 && (
        <CompareCondosModal
          items={compareListings}
          onClose={() => setIsCompareOpen(false)}
          onRemoveItem={(id) =>
            setCompareIds((prev) => {
              const next = prev.filter((item) => item !== id);
              if (next.length === 0) setIsCompareOpen(false);
              return next;
            })
          }
          onSelectCondo={(item) => {
            setIsCompareOpen(false);
            openListing(item);
          }}
          onQuickChat={(item) => handleStartChat(item)}
        />
      )}

      {/* Floating Bottom-Right Chat Popup */}
      {currentUser && activeTab !== 'chat' && (
        <FloatingChatWidget
          threads={chatThreads}
          activeThreadId={activeThreadId}
          escrowTxs={escrowTxs}
          onSelectThread={(id) => {
            setActiveThreadId(id);
            setChatThreads((prev) =>
              prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
            );
          }}
          onSendMessage={handleSendMessage}
          onPayEscrow={(threadId, amount) => handlePayEscrow(threadId, amount)}
          onAcceptOffer={handleAcceptOffer}
          onPayOfferEscrow={handlePayOfferEscrow}
          onConfirmHandover={reviewHandover}
          onOpenFullChat={() => {
            setActiveTab('chat');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {moneyReviewDialog}

      {/* Toast Notification */}
      <p role="status" className="sr-only">{toast && t(toast)}</p>
      {toast && (
        <div aria-hidden="true" className="fixed inset-x-3 bottom-20 z-50 flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl lg:bottom-5">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{t(toast)}</span>
        </div>
      )}
    </div>
  );
}

export default App;

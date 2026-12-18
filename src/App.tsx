import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Heart,
  Plus,
  Scale,
  SearchX,
  ShieldAlert,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { Navbar, type NavTab } from './components/Navbar';
import { PackagesAdsView } from './components/PackagesAdsView';
import { PostCondoModal } from './components/PostCondoModal';
import { ProfileView } from './components/ProfileView';
import { PromoBannerSlider } from './components/PromoBannerSlider';
import { QuickSearchModal } from './components/QuickSearchModal';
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
  TIER_CONFIGS,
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
import {
  enrichListingMeta,
  formatBaht,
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
  return 'visitor';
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

export function App() {
  const [routeMode, setRouteMode] = useState<'visitor' | 'common' | 'pro' | 'premium' | 'admin'>(() =>
    getRouteMode(window.location.pathname)
  );
  const isAdminRoute = routeMode === 'admin';
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // Platform Mock State (Auth, Chat, Escrow, Wallet, Ads, Admin)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    createUserForRoute(getRouteMode(window.location.pathname))
  );

  useEffect(() => {
    const onPopState = () => {
      const nextMode = getRouteMode(window.location.pathname);
      setRouteMode(nextMode);
      setCurrentUser(createUserForRoute(nextMode));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    window.history.pushState({}, '', path);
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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [favorites, setFavorites] = useState<string[]>(() => getSavedFavorites());
  const ownerToken = useMemo(() => getOwnerToken(), []);

  const [selectedListing, setSelectedListing] = useState<CondoListing | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<CondoListing | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [boostOverrides, setBoostOverrides] = useState<
    Record<string, 'spotlight' | 'hot'>
  >({});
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const loadListings = useCallback(async (currentFilters: ListingFilters) => {
    setIsLoading(true);
    setError('');
    try {
      const [filteredData, fullData] = await Promise.all([
        fetchListings(currentFilters),
        fetchListings({}),
      ]);
      setListings(filteredData.map((item, idx) => enrichListingMeta(item, idx)));
      setAllListings(fullData.map((item, idx) => enrichListingMeta(item, idx)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadListings(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, loadListings]);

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
    const shareUrl = `${window.location.origin}/?condo=${listing.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard errors
    }
    showToast(`คัดลอกลิงก์ "${listing.projectName}" แล้ว`);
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
    (items: CondoListing[]) => {
      const withBoost = items.map((item) => ({
        ...item,
        boostTier: boostOverrides[item.id] ?? item.boostTier ?? null,
      }));

      const filtered = withBoost.filter((item) => {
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

      return [...filtered].sort((a, b) => {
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
        allListings.filter((item) => item.ownerToken === ownerToken)
      ),
    [allListings, ownerToken, applyEnrichmentAndSort]
  );

  const favoriteListings = useMemo(
    () =>
      applyEnrichmentAndSort(
        allListings.filter((item) => favorites.includes(item.id))
      ),
    [allListings, favorites, applyEnrichmentAndSort]
  );

  const displayedListings = useMemo(() => {
    if (activeTab === 'favorites') return favoriteListings;
    if (activeTab === 'mine') return myListings;
    return applyEnrichmentAndSort(listings);
  }, [activeTab, favoriteListings, myListings, listings, applyEnrichmentAndSort]);

  const handleOpenPostModal = () => {
    if (!currentUser) {
      showToast('กรุณาเข้าสู่ระบบ (/Common, /Pro, /Premium) เพื่อลงประกาศ');
      setIsAuthModalOpen(true);
      return;
    }
    const tier = currentUser.tier;
    const tierCfg = TIER_CONFIGS.find((t) => t.id === tier) ?? TIER_CONFIGS[0];
    if (myListings.length >= tierCfg.maxListings) {
      showToast(
        `แพ็กเกจ ${tier === 'free' ? 'COMMON' : tier.toUpperCase()} ลงได้สูงสุด ${tierCfg.maxListings} ห้อง — กรุณาอัปเกรดเป็น Pro/Premium`
      );
      setActiveTab('packages');
      return;
    }
    setEditingListing(null);
    setIsPostModalOpen(true);
  };

  const handleCreateOrUpdate = async (data: CondoFormData) => {
    if (editingListing) {
      const updated = await updateListing(editingListing.id, data);
      setEditingListing(null);
      setIsPostModalOpen(false);
      if (selectedListing?.id === updated.id) {
        setSelectedListing(enrichListingMeta(updated));
      }
      await loadListings(filters);
      showToast('อัปเดตประกาศเรียบร้อยแล้ว');
    } else {
      await createListing({ ...data, ownerToken });
      setIsPostModalOpen(false);
      setActiveTab('browse');
      await loadListings(filters);
      showToast('ลงประกาศคอนโดเรียบร้อยแล้ว!');
    }
  };

  const handleToggleStatus = async (listing: CondoListing) => {
    const nextStatus = listing.status === 'active' ? 'closed' : 'active';
    const updated = await updateListing(listing.id, { status: nextStatus });
    setSelectedListing(enrichListingMeta(updated));
    await loadListings(filters);
    showToast(
      nextStatus === 'closed'
        ? 'อัปเดตสถานะเป็นปิดการขาย/เช่าแล้ว'
        : 'เปิดประกาศใหม่อีกครั้งแล้ว'
    );
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้?')) return;
    await deleteListing(id);
    setSelectedListing(null);
    await loadListings(filters);
    showToast('ลบประกาศเรียบร้อยแล้ว');
  };

  // Chat & Escrow Handlers
  const handleStartChat = (listing: CondoListing, offerAmount?: number) => {
    if (!currentUser) {
      setSelectedListing(null);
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

    setSelectedListing(null);
    setActiveTab('chat');
    showToast(offerAmount ? 'ส่งข้อเสนอเข้าห้องแชทแล้ว' : 'เปิดห้องแชทในเว็บแล้ว');
  };

  const handleBookEscrow = (listing: CondoListing, depositAmount: number) => {
    if (!currentUser) {
      setSelectedListing(null);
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
    setSelectedListing(null);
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
    if (!thread?.escrowTxId) return;

    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === thread.escrowTxId
          ? {
              ...tx,
              status: 'available',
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
  };

  const handleOpenDispute = (threadId: string) => {
    const thread = chatThreads.find((t) => t.id === threadId);
    if (!thread?.escrowTxId) return;

    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === thread.escrowTxId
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
  const handleRequestWithdraw = (
    amount: number,
    bankName: string,
    accountNo: string,
    accountName: string
  ) => {
    const newReq: WithdrawRequest = {
      id: `wd-${Date.now()}`,
      sellerName: currentUser?.displayName ?? 'สมาชิก CondoHub',
      bankName,
      accountNo,
      accountName,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setWithdrawRequests((prev) => [newReq, ...prev]);

    // Mark available txs as withdrawn up to amount
    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.status === 'available' ? { ...tx, status: 'withdrawn' } : tx
      )
    );
    showToast(`ส่งคำขอถอนเงิน ${formatBaht(amount)} เรียบร้อย (รออนุมัติ)`);
  };

  // Packages & Ads
  const handleUpgradeTier = (tier: UserTier) => {
    const nextPath = tier === 'free' ? '/Common' : tier === 'pro' ? '/Pro' : '/Premium';
    navigateTo(nextPath);
    showToast(
      `เปลี่ยนเป็นแพ็กเกจ ${tier === 'free' ? 'Common' : tier.toUpperCase()} (${nextPath}) เรียบร้อยแล้ว!`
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
    if (adsCredits < costCredits) {
      showToast('Ads Credit ไม่เพียงพอ กรุณาเติมเครดิตก่อนครับ');
      return;
    }
    const target = allListings.find((l) => l.id === listingId);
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
    setWithdrawRequests((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, status: 'approved', approvedAt: new Date().toISOString() }
          : w
      )
    );
    showToast('อนุมัติการโอนเงินถอนเข้าบัญชีเรียบร้อย');
  };

  const handleResolveDispute = (txId: string, decision: 'release' | 'refund') => {
    setEscrowTxs((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: decision === 'release' ? 'available' : 'refunded',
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
  };

  const unreadChatCount = chatThreads.reduce((s, t) => s + t.unreadCount, 0);

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">
                  CondoHub <span className="text-rose-400">Admin</span>
                </span>
                <span className="block text-[10px] text-slate-400">
                  ระบบหลังบ้านผู้ดูแลระบบ (/admin)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับหน้าเว็บหลัก
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <AdminDashboardView
            listings={applyEnrichmentAndSort(allListings)}
            escrowTxs={escrowTxs}
            withdrawRequests={withdrawRequests}
            campaigns={adsCampaigns}
            adsTopUps={adsTopUps}
            users={adminUsers}
            onApproveWithdraw={handleApproveWithdraw}
            onResolveDispute={handleResolveDispute}
            onApproveAdsTopUp={handleApproveAdsTopUp}
            onRejectAdsTopUp={handleRejectAdsTopUp}
            onResetUserPassword={handleResetUserPassword}
            onUpdateUserCredits={handleUpdateUserCredits}
          />
        </main>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          setIsQuickSearchOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isQuickSearchOpen={isQuickSearchOpen}
        onOpenQuickSearch={() => setIsQuickSearchOpen((prev) => !prev)}
        onOpenPostModal={handleOpenPostModal}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        favoritesCount={favoriteListings.length}
        myListingsCount={myListings.length}
        unreadChatCount={unreadChatCount}
        currentUser={currentUser}
      />

      {(activeTab === 'home' || activeTab === 'browse') && (
        <HeroSearch
          searchQuery={filters.q || ''}
          onSearchChange={(q) => {
            setFilters((prev) => ({ ...prev, q }));
            if (activeTab === 'home' && q.trim().length > 0) {
              setActiveTab('browse');
            }
          }}
          listingType={filters.type || 'all'}
          onTypeChange={(type) => {
            setFilters((prev) => ({ ...prev, type }));
            if (activeTab === 'home') {
              setActiveTab('browse');
            }
          }}
          totalCount={allListings.filter((l) => l.status === 'active').length}
        />
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'home' && (
          <HomeLandingView
            listings={applyEnrichmentAndSort(allListings)}
            favorites={favorites}
            compareIds={compareIds}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onShare={handleShareListing}
            onQuickChat={(item) => handleStartChat(item)}
            onSelectCondo={setSelectedListing}
            onGoToSearch={(patch, tag) => {
              handleResetAllFilters();
              if (patch) setFilters((prev) => ({ ...prev, ...patch }));
              if (tag && tag !== 'all') setSelectedTags([tag]);
              setActiveTab('browse');
            }}
            onOpenPackages={() => setActiveTab('packages')}
            onOpenPostModal={handleOpenPostModal}
          />
        )}
        {activeTab === 'chat' && (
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
            onConfirmHandover={handleConfirmHandover}
            onOpenDispute={handleOpenDispute}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            currentTier={currentUser?.tier ?? 'free'}
            escrowTxs={escrowTxs}
            withdrawRequests={withdrawRequests}
            adsTopUps={adsTopUps}
            adsCredits={adsCredits}
            defaultBank={currentUser?.bankAccount}
            onRequestWithdraw={handleRequestWithdraw}
            onTopUpAdsCredits={handleTopUpCredits}
          />
        )}

        {activeTab === 'packages' && (
          <PackagesAdsView
            currentTier={currentUser?.tier ?? 'free'}
            adsCredits={adsCredits}
            listings={applyEnrichmentAndSort(allListings)}
            campaigns={adsCampaigns}
            onUpgradeTier={handleUpgradeTier}
            onTopUpCredits={handleTopUpCredits}
            onLaunchBoost={handleLaunchBoost}
          />
        )}

        {activeTab === 'profile' && currentUser && (
          <ProfileView
            user={currentUser}
            myListingsCount={myListings.length}
            onSaveProfile={(updated) => {
              setCurrentUser(updated);
              showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
            }}
            onGoToPackages={() => setActiveTab('packages')}
            onGoToWallet={() => setActiveTab('wallet')}
          />
        )}

        {(activeTab === 'browse' || activeTab === 'favorites' || activeTab === 'mine') && (
          <>
            {activeTab === 'browse' && (
              <div className="mb-6 space-y-4">
                <FilterBar
                  filters={filters}
                  onChange={setFilters}
                  extraFilters={extraFilters}
                  onChangeExtraFilters={setExtraFilters}
                  onReset={handleResetAllFilters}
                  resultCount={displayedListings.length}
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
                  <h1 className="text-2xl font-bold text-slate-900">รายการโปรดของคุณ</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    คอนโดที่คุณกดถูกใจไว้ ({favoriteListings.length} รายการ)
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'mine' && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">ประกาศของฉัน</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    จัดการ แก้ไข ยิงแอด หรืออัปเดตสถานะประกาศที่คุณลงไว้ ({myListings.length} รายการ)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenPostModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  ลงประกาศใหม่
                </button>
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {isLoading ? (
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
                    ? 'ยังไม่มีรายการโปรด'
                    : activeTab === 'mine'
                      ? 'คุณยังไม่ได้ลงประกาศคอนโด'
                      : 'ไม่พบประกาศที่ตรงกับเงื่อนไข'}
                </h3>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  {activeTab === 'favorites'
                    ? 'กดปุ่มหัวใจบนการ์ดคอนโดที่สนใจ เพื่อเก็บไว้เปรียบเทียบภายหลัง'
                    : activeTab === 'mine'
                      ? 'เริ่มต้นลงประกาศขายหรือปล่อยเช่าคอนโดของคุณได้ฟรีในไม่กี่ขั้นตอน'
                      : 'ลองปรับคำค้นหา ทำเล หรือช่วงราคาใหม่อีกครั้ง'}
                </p>
                {activeTab === 'mine' ? (
                  <button
                    type="button"
                    onClick={handleOpenPostModal}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    ลงประกาศแรกของคุณ
                  </button>
                ) : activeTab === 'browse' ? (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="mt-5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    แสดงประกาศทั้งหมด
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
                onSelect={setSelectedListing}
              />
            ) : (
              <div className="space-y-8">
                {Array.from({
                  length: Math.ceil(displayedListings.length / 12),
                }).map((_, chunkIdx, arr) => {
                  const chunk = displayedListings.slice(
                    chunkIdx * 12,
                    chunkIdx * 12 + 12
                  );
                  const isLastChunk = chunkIdx === arr.length - 1;
                  return (
                    <div key={`chunk-${chunkIdx}`} className="space-y-8">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {chunk.map((listing) => (
                          <CondoCard
                            key={listing.id}
                            listing={listing}
                            isFavorite={favorites.includes(listing.id)}
                            isCompared={compareIds.includes(listing.id)}
                            onToggleFavorite={handleToggleFavorite}
                            onToggleCompare={handleToggleCompare}
                            onShare={handleShareListing}
                            onQuickChat={(item) => handleStartChat(item)}
                            onSelect={setSelectedListing}
                          />
                        ))}
                      </div>

                      {activeTab === 'browse' && !isLastChunk && (
                        <PromoBannerSlider
                          initialIndex={chunkIdx}
                          onOpenPackages={() => setActiveTab('packages')}
                          onFilterSpotlight={() => {
                            handleResetAllFilters();
                            showToast('แสดงคอนโดที่รองรับระบบกลาง CondoHub Escrow');
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter
        onApplyFilter={(patch, lifestyle = 'all') => {
          setFilters((prev) => ({ ...prev, ...patch }));
          setSelectedTags(lifestyle === 'all' ? [] : [lifestyle]);
          setActiveTab('browse');
          showToast('กรองประกาศตามรายการที่เลือกแล้ว');
        }}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSubscribeNewsletter={(email) =>
          showToast(`สมัครรับแจ้งเตือนคอนโดใหม่ที่ ${email} เรียบร้อยแล้ว`)
        }
      />

      {/* Detail Modal */}
      {selectedListing && (
        <CondoDetailModal
          listing={selectedListing}
          isFavorite={favorites.includes(selectedListing.id)}
          isOwner={selectedListing.ownerToken === ownerToken}
          onClose={() => setSelectedListing(null)}
          onToggleFavorite={handleToggleFavorite}
          onEdit={(item) => {
            setSelectedListing(null);
            setEditingListing(item);
            setIsPostModalOpen(true);
          }}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
          onStartChat={handleStartChat}
          onBookEscrow={handleBookEscrow}
          onBoostListing={() => {
            setSelectedListing(null);
            setActiveTab('packages');
          }}
        />
      )}

      {/* Post / Edit Modal */}
      {isPostModalOpen && (
        <PostCondoModal
          initialData={editingListing}
          onClose={() => {
            setIsPostModalOpen(false);
            setEditingListing(null);
          }}
          onSubmit={handleCreateOrUpdate}
        />
      )}

      {/* Quick Search Modal */}
      {isQuickSearchOpen && (
        <QuickSearchModal
          onClose={() => setIsQuickSearchOpen(false)}
          onApplyFilter={(patch, lifestyle = 'all') => {
            setFilters((prev) => ({ ...prev, ...patch }));
            setSelectedTags(lifestyle === 'all' ? [] : [lifestyle]);
            setActiveTab('browse');
            window.scrollTo({ top: 360, behavior: 'smooth' });
            showToast('กรองคอนโดตามตัวเลือกค้นหาด่วนแล้ว');
          }}
        />
      )}

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <AuthModal
          currentUser={currentUser}
          onClose={() => setIsAuthModalOpen(false)}
          onNavigateRoute={(path) => navigateTo(path)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            showToast(`เข้าสู่ระบบในชื่อ ${user.displayName} แล้ว`);
            if (user.role === 'admin') {
              navigateTo('/admin');
            } else if (routeMode === 'visitor') {
              navigateTo('/Common');
            }
          }}
          onLogout={() => {
            navigateTo('/');
            showToast('ออกจากระบบแล้ว (โหมดคนเข้าชม)');
          }}
        />
      )}

      {/* Floating Compare Bar (up to 3 condos) */}
      {compareListings.length > 0 && (
        <div className="fixed bottom-[68px] left-3 z-30 flex items-center gap-2 rounded-2xl border border-amber-300 bg-slate-900 px-3.5 py-2.5 text-white shadow-2xl lg:bottom-5 lg:left-5 lg:z-40">
          <Scale className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="text-xs font-bold">
            เปรียบเทียบ ({compareListings.length}/3)
          </span>
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="rounded-xl bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            ดูตาราง
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            ล้าง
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
          onSelectCondo={(item) => setSelectedListing(item)}
          onQuickChat={(item) => handleStartChat(item)}
        />
      )}

      {/* Floating Bottom-Right Chat Popup (hidden on /chat page, QuickSearch, and for visitors) */}
      {currentUser && activeTab !== 'chat' && !isQuickSearchOpen && (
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
          onConfirmHandover={handleConfirmHandover}
          onOpenFullChat={() => {
            setActiveTab('chat');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;

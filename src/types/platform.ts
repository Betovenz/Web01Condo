export type UserTier = 'free' | 'pro' | 'premium';
export type UserRole = 'buyer' | 'seller' | 'admin';
export type SellerKycStatus = 'unverified' | 'pending' | 'verified';

export interface SellerKycInfo {
  status: SellerKycStatus;
  fullNameOnId: string;
  nationalIdMasked: string;
  idCardFileName?: string;
  selfieFileName?: string;
  submittedAt?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  phone: string;
  role: UserRole;
  tier: UserTier;
  isVerified: boolean;
  sellerKyc?: SellerKycInfo;
  bankAccount?: {
    bankName: string;
    accountNo: string;
    accountName: string;
  };
}

export type EscrowStatus = 'held' | 'available' | 'withdrawn' | 'disputed' | 'refunded';

export interface EscrowTransaction {
  id: string;
  listingId: string;
  listingTitle: string;
  listingType: 'sale' | 'rent';
  buyerName: string;
  sellerName: string;
  amount: number;
  feeRate: number;
  feeAmount: number;
  netAmount: number;
  status: EscrowStatus;
  createdAt: string;
  note: string;
  decision?: { action: 'release' | 'refund'; by: string; at: string };
}

export interface WithdrawAllocation {
  txId: string;
  amount: number;
}

export interface WithdrawRequest {
  id: string;
  requestedBy?: string;
  sellerName: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  amount: number;
  status: 'pending' | 'approved';
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  allocations?: WithdrawAllocation[];
}

export interface ChatMessage {
  id: string;
  sender: 'buyer' | 'seller' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  offerAmount?: number;
  offerStatus?: 'pending' | 'accepted' | 'paid';
  receiptTxId?: string;
  escrowAction?: 'deposit_request' | 'deposit_paid' | 'handover_confirmed' | 'dispute_opened';
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingProject: string;
  listingPrice: number;
  listingType: 'sale' | 'rent';
  listingImage: string;
  buyerName: string;
  sellerName: string;
  unreadCount: number;
  escrowTxId?: string;
  messages: ChatMessage[];
}

export interface AdsCampaign {
  id: string;
  listingId: string;
  listingTitle: string;
  packageType: 'spotlight' | 'hot';
  days: number;
  costCredits: number;
  impressions: number;
  clicks: number;
  leads: number;
  status: 'active' | 'ended';
  startedAt: string;
}

export interface TierConfig {
  id: UserTier;
  name: string;
  priceMonthly: number;
  maxListings: number;
  escrowFeePercent: number;
  freeBoostPerMonth: number;
  badgeLabel: string;
  features: string[];
}

export type AdsTopUpStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'credited_error';

export interface AdsTopUpRequest {
  id: string;
  username: string;
  displayName: string;
  amountBaht: number;
  credits: number;
  paymentMethod: 'QR PromptPay' | 'Bank Transfer';
  slipRef: string;
  status: AdsTopUpStatus;
  createdAt: string;
  note?: string;
}

export interface AdsCreditAdjustmentLog {
  id: string;
  username: string;
  creditsAdded: number;
  reason: string;
  refTopUpId?: string;
  adminName: string;
  createdAt: string;
}

export interface AdminManagedUser extends UserProfile {
  adsCredits: number;
  createdAt: string;
  lastLoginAt: string;
  passwordUpdatedAt?: string;
}

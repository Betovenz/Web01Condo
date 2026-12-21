import type { EscrowStatus, EscrowTransaction, WithdrawAllocation, WithdrawRequest } from '../types/platform';

export const MIN_WITHDRAWAL = 100;

export const ESCROW_STATUS: Record<EscrowStatus, { label: string; tone: string; next: string }> = {
  held: { label: 'พักเงินรอตรวจรับ', tone: 'bg-amber-100 text-amber-900', next: 'ผู้ซื้อหรือผู้เช่าตรวจรับห้องก่อนยืนยันปล่อยเงิน' },
  available: { label: 'ปล่อยเงินแล้ว', tone: 'bg-emerald-100 text-emerald-900', next: 'ผู้ขายตรวจยอดพร้อมถอนและคำขอใน Wallet' },
  disputed: { label: 'รอตรวจข้อพิพาท', tone: 'bg-rose-100 text-rose-900', next: 'ผู้ดูแลตรวจหลักฐานก่อนตัดสินใจคืนหรือปล่อยเงิน' },
  withdrawn: { label: 'ถอนแล้ว', tone: 'bg-blue-100 text-blue-900', next: 'ตรวจประวัติคำขอถอนใน Wallet' },
  refunded: { label: 'คืนเงินผู้ซื้อแล้ว', tone: 'bg-slate-200 text-slate-900', next: 'ผู้ซื้อเป็นผู้รับยอดคืนของดีลนี้' },
};

const satang = (amount: number) => Math.round(amount * 100);

export function formatEscrowMoney(amount: number) {
  return `฿${new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2, minimumFractionDigits: amount % 1 === 0 ? 0 : 2 }).format(amount)}`;
}

export function getWithdrawalBalances(txs: EscrowTransaction[], requests: WithdrawRequest[]) {
  const balances = new Map<string, { available: number; pending: number; approved: number }>();
  for (const tx of txs) {
    if (tx.status === 'available') balances.set(tx.id, { available: satang(tx.netAmount), pending: 0, approved: 0 });
  }
  for (const request of requests) {
    for (const allocation of request.allocations ?? []) {
      const balance = balances.get(allocation.txId);
      if (!balance) continue;
      const amount = Math.min(balance.available, Math.max(0, satang(allocation.amount)));
      balance.available -= amount;
      balance[request.status] += amount;
    }
  }
  return new Map(Array.from(balances, ([id, balance]) => [id, {
    available: balance.available / 100,
    pending: balance.pending / 100,
    approved: balance.approved / 100,
  }]));
}

export function allocateWithdrawal(txs: EscrowTransaction[], requests: WithdrawRequest[], amount: number): WithdrawAllocation[] | null {
  if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL || Math.abs(amount * 100 - satang(amount)) > 1e-7) return null;
  const balances = getWithdrawalBalances(txs, requests);
  let remaining = satang(amount);
  const allocations: WithdrawAllocation[] = [];
  const oldestFirst = [...txs].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const tx of oldestFirst) {
    const used = Math.min(remaining, satang(balances.get(tx.id)?.available ?? 0));
    if (used <= 0) continue;
    allocations.push({ txId: tx.id, amount: used / 100 });
    remaining -= used;
    if (remaining === 0) return allocations;
  }
  return null;
}

export function maskBankAccount(account: string) {
  const digits = account.replace(/\D/g, '');
  return `•••• ${digits.slice(-4)}`;
}

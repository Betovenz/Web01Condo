import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  HandCoins,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useState } from 'react';
import type { ChatThread, EscrowTransaction } from '../types/platform';
import { formatBaht } from '../utils/format';
import { MakeOfferModal, ScheduleViewingModal } from './ChatActionModals';
import { ContractReceiptModal } from './ContractReceiptModal';
import { OfferActionCard } from './OfferActionCard';

interface ChatEscrowViewProps {
  threads: ChatThread[];
  activeThreadId: string;
  escrowTxs: EscrowTransaction[];
  onSelectThread: (id: string) => void;
  onSendMessage: (threadId: string, text: string, offerAmount?: number) => void;
  onPayEscrow: (threadId: string, amount: number) => void;
  onAcceptOffer: (threadId: string, msgId: string) => void;
  onPayOfferEscrow: (threadId: string, msgId: string, amount: number) => void;
  onConfirmHandover: (threadId: string) => void;
  onOpenDispute: (threadId: string) => void;
}

export function ChatEscrowView({
  threads,
  activeThreadId,
  escrowTxs,
  onSelectThread,
  onSendMessage,
  onPayEscrow,
  onAcceptOffer,
  onPayOfferEscrow,
  onConfirmHandover,
  onOpenDispute,
}: ChatEscrowViewProps) {
  const [messageText, setMessageText] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [modalDoc, setModalDoc] = useState<{
    mode: 'contract' | 'receipt';
    offerAmount: number;
    txId?: string;
  } | null>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const relatedTx = activeThread?.escrowTxId
    ? escrowTxs.find((tx) => tx.id === activeThread.escrowTxId)
    : escrowTxs.find((tx) => tx.listingId === activeThread?.listingId);

  const suggestedDeposit = activeThread
    ? activeThread.listingType === 'sale'
      ? 50000
      : activeThread.listingPrice * 2
    : 50000;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !messageText.trim()) return;
    onSendMessage(activeThread.id, messageText.trim());
    setMessageText('');
  };

  return (
    <div className="flex h-[650px] flex-row overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* Left: Collapsible Thread Sidebar (Always left-right split) */}
      <aside
        className={`flex shrink-0 flex-col border-r border-slate-200 bg-slate-50/50 transition-all duration-200 ${
          isSidebarCollapsed ? 'w-14 sm:w-20' : 'w-44 sm:w-72 md:w-80'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3.5">
          {!isSidebarCollapsed && (
            <div className="flex min-w-0 items-center gap-2">
              <MessageSquare className="h-4 w-4 shrink-0 text-teal-600" />
              <h2 className="truncate text-sm font-bold text-slate-900">
                แชท ({threads.length})
              </h2>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            title={isSidebarCollapsed ? 'ขยายแถบรายชื่อแชท' : 'ย่อแถบรายชื่อแชท'}
            aria-label={isSidebarCollapsed ? 'ขยายแถบรายชื่อแชท' : 'ย่อแถบรายชื่อแชท'}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-700 cursor-pointer ${
              isSidebarCollapsed ? 'mx-auto' : ''
            }`}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {threads.map((thread) => {
            const isActive = thread.id === activeThread?.id;
            const lastMsg = thread.messages[thread.messages.length - 1];

            if (isSidebarCollapsed) {
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  title={`${thread.listingProject} — ${thread.buyerName}`}
                  className={`relative flex w-full items-center justify-center py-3 transition cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 border-l-2 border-teal-600'
                      : 'hover:bg-white'
                  }`}
                >
                  <img
                    src={thread.listingImage}
                    alt={thread.listingProject}
                    className="h-10 w-10 rounded-xl object-cover shadow-xs"
                  />
                  {thread.unreadCount > 0 && (
                    <span className="absolute right-2 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                      {thread.unreadCount}
                    </span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className={`flex w-full items-start gap-2.5 px-3.5 py-3.5 text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-teal-50/90 border-l-2 border-teal-600'
                    : 'hover:bg-white'
                }`}
              >
                <img
                  src={thread.listingImage}
                  alt={thread.listingProject}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {thread.listingProject}
                    </p>
                    {thread.unreadCount > 0 && (
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {thread.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-teal-700">
                    {thread.buyerName} ↔ {thread.sellerName}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-slate-500">
                    {lastMsg?.text}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right: Active Chat Room + Escrow Bar */}
      {activeThread ? (
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Chat Header + Condo Card Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={activeThread.listingImage}
                alt={activeThread.listingProject}
                className="h-11 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {activeThread.listingTitle}
                </p>
                <p className="text-xs font-semibold text-teal-700">
                  ราคาตั้ง: {formatBaht(activeThread.listingPrice)}
                  {activeThread.listingType === 'rent' ? ' / เดือน' : ''}
                </p>
              </div>
            </div>

            {/* Escrow Status Pill */}
            <div className="flex items-center gap-2">
              {relatedTx ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    relatedTx.status === 'held'
                      ? 'bg-amber-100 text-amber-800'
                      : relatedTx.status === 'available' || relatedTx.status === 'withdrawn'
                        ? 'bg-emerald-100 text-emerald-800'
                        : relatedTx.status === 'disputed'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Escrow:{' '}
                  {relatedTx.status === 'held'
                    ? `พักเงิน ${formatBaht(relatedTx.amount)}`
                    : relatedTx.status === 'available'
                      ? 'ยืนยันแล้ว (พร้อมถอน)'
                      : relatedTx.status === 'withdrawn'
                        ? 'ถอนเงินแล้ว'
                        : relatedTx.status === 'disputed'
                          ? 'อยู่ระหว่างตรวจสอบข้อพิพาท'
                          : 'คืนเงินแล้ว'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                  ยังไม่วางเงินมัดจำ
                </span>
              )}
            </div>
          </div>

          {/* Anti-scam warning */}
          <div className="flex items-center gap-2 border-b border-amber-100 bg-amber-50 px-5 py-2 text-[11px] font-medium text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              เพื่อความปลอดภัย กรุณาชำระเงินจอง/มัดจำผ่านปุ่ม <strong>ระบบกลาง CondoHub Escrow</strong> เท่านั้น ห้ามโอนเงินตรงนอกระบบก่อนตรวจรับห้อง
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-5">
            {activeThread.messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className="max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center text-xs font-semibold text-emerald-900 shadow-xs">
                      <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
                      {msg.text}
                      <span className="mt-1 block text-[10px] text-emerald-600">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              }

              const isMe = msg.sender === 'seller';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                      isMe
                        ? 'bg-teal-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p
                      className={`text-[10px] font-bold ${
                        isMe ? 'text-teal-200' : 'text-slate-400'
                      }`}
                    >
                      {msg.senderName} · {msg.timestamp}
                    </p>
                    <p className="mt-1 leading-relaxed">{msg.text}</p>
                    {msg.offerAmount && (
                      <OfferActionCard
                        msg={msg}
                        depositAmount={suggestedDeposit}
                        isMe={isMe}
                        onReadContract={(amt, txId) =>
                          setModalDoc({ mode: 'contract', offerAmount: amt, txId })
                        }
                        onReadReceipt={(amt, txId) =>
                          setModalDoc({ mode: 'receipt', offerAmount: amt, txId })
                        }
                        onAcceptOffer={(msgId) => onAcceptOffer(activeThread.id, msgId)}
                        onPayOffer={(msgId, amt) =>
                          onPayOfferEscrow(activeThread.id, msgId, amt)
                        }
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Escrow Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {(!relatedTx || relatedTx.status === 'refunded') && (
                <button
                  type="button"
                  onClick={() => onPayEscrow(activeThread.id, suggestedDeposit)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <HandCoins className="h-3.5 w-3.5" />
                  ชำระมัดจำเข้าตัวกลาง ({formatBaht(suggestedDeposit)})
                </button>
              )}

              {relatedTx?.status === 'held' && (
                <>
                  <button
                    type="button"
                    onClick={() => onConfirmHandover(activeThread.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    ยืนยันรับห้อง/ทำสัญญา (ปล่อยเงินให้ผู้ขาย)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDispute(activeThread.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    แจ้งข้อพิพาท / ขอคืนเงิน
                  </button>
                </>
              )}
            </div>

            {/* Trigger Centered Modals for Schedule Viewing & Make Offer */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowScheduleModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                นัดดูห้อง
              </button>

              <button
                type="button"
                onClick={() => setShowOfferModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Tag className="h-3.5 w-3.5" />
                ยื่นข้อเสนอ
              </button>
            </div>
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-100 bg-white px-3 py-3 sm:px-5"
          >
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="พิมพ์ข้อความ..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none sm:px-4"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-teal-700 cursor-pointer sm:px-4"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">ส่ง</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          ยังไม่มีห้องแชท กด "ทักแชทผู้ลงประกาศ" จากหน้าคอนโดได้เลย
        </div>
      )}

      {modalDoc && activeThread && (
        <ContractReceiptModal
          mode={modalDoc.mode}
          thread={activeThread}
          offerAmount={modalDoc.offerAmount}
          tx={
            modalDoc.txId
              ? escrowTxs.find((t) => t.id === modalDoc.txId)
              : relatedTx
          }
          onClose={() => setModalDoc(null)}
        />
      )}

      {showScheduleModal && activeThread && (
        <ScheduleViewingModal
          thread={activeThread}
          onClose={() => setShowScheduleModal(false)}
          onConfirm={(date, time, note) => {
            const formattedDate = new Intl.DateTimeFormat('th-TH', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }).format(new Date(date));
            onSendMessage(
              activeThread.id,
              `ขอนัดเข้าดูห้องวันที่ ${formattedDate} เวลา ${time} น.${note ? ` (${note})` : ''}`
            );
          }}
        />
      )}

      {showOfferModal && activeThread && (
        <MakeOfferModal
          thread={activeThread}
          onClose={() => setShowOfferModal(false)}
          onConfirm={(amt, note) =>
            onSendMessage(
              activeThread.id,
              `ขอยื่นข้อเสนอราคาที่ ${formatBaht(amt)}${note ? ` — ${note}` : ''}`,
              amt
            )
          }
        />
      )}
    </div>
  );
}

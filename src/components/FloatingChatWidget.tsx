import { useT } from '../i18n/language';
import {
  CalendarClock,
  CheckCircle2,
  HandCoins,
  Maximize2,
  MessageSquare,
  Minus,
  Send,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChatThread, EscrowTransaction } from '../types/platform';
import { formatBaht } from '../utils/format';
import { MakeOfferModal, ScheduleViewingModal } from './ChatActionModals';
import { ContractReceiptModal } from './ContractReceiptModal';
import { OfferActionCard } from './OfferActionCard';

interface FloatingChatWidgetProps {
  threads: ChatThread[];
  activeThreadId: string;
  escrowTxs: EscrowTransaction[];
  onSelectThread: (id: string) => void;
  onSendMessage: (threadId: string, text: string, offerAmount?: number) => void;
  onPayEscrow: (threadId: string, amount: number) => void;
  onAcceptOffer: (threadId: string, msgId: string) => void;
  onPayOfferEscrow: (threadId: string, msgId: string, amount: number) => void;
  onConfirmHandover: (threadId: string) => void;
  onOpenFullChat: () => void;
}

export function FloatingChatWidget({
  threads,
  activeThreadId,
  escrowTxs,
  onSelectThread,
  onSendMessage,
  onPayEscrow,
  onAcceptOffer,
  onPayOfferEscrow,
  onConfirmHandover,
  onOpenFullChat,
}: FloatingChatWidgetProps) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [modalDoc, setModalDoc] = useState<{
    mode: 'contract' | 'receipt';
    offerAmount: number;
    txId?: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const unreadTotal = threads.reduce((sum, t) => sum + t.unreadCount, 0);

  const relatedTx = activeThread?.escrowTxId
    ? escrowTxs.find((tx) => tx.id === activeThread.escrowTxId)
    : escrowTxs.find((tx) => tx.listingId === activeThread?.listingId);

  const suggestedDeposit = activeThread
    ? activeThread.listingType === 'sale'
      ? 50000
      : activeThread.listingPrice * 2
    : 50000;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, activeThread?.messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !text.trim()) return;
    onSendMessage(activeThread.id, text.trim());
    setText('');
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t("แชทคุยด่วน")}
        className="fixed right-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 hidden h-11 w-11 items-center justify-center gap-2 rounded-full bg-brand-600 text-xs font-bold text-white shadow-xl shadow-brand-900/25 transition-all hover:scale-[1.02] hover:bg-brand-700 cursor-pointer sm:h-auto sm:w-auto sm:px-4 sm:py-3 sm:text-sm lg:bottom-5 lg:right-5 lg:z-40 lg:flex"
      >
        <MessageSquare className="h-5 w-5" />
        <span className="hidden sm:inline">{t("แชทคุยด่วน")}</span>
        {unreadTotal > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-extrabold text-white sm:static">
            {unreadTotal}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed right-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 flex h-[480px] max-h-[calc(100dvh-10rem-env(safe-area-inset-bottom))] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl sm:right-5 sm:h-[520px] sm:w-[540px] lg:bottom-5 lg:max-h-[82dvh]">
      {/* Main Widget Body (Style 2: Split Mini-Inbox) */}
      <div className="flex min-h-0 flex-1">
        {/* Left Thread Inbox Sidebar */}
        <div className="flex w-14 shrink-0 flex-col border-r border-slate-200 bg-slate-50 sm:w-44">
          <div className="flex items-center justify-center border-b border-slate-200 px-2 py-2.5 sm:justify-between sm:px-3">
            <span className="hidden text-xs font-bold text-slate-800 sm:inline">
              {t("แชท (")}{threads.length})
            </span>
            {unreadTotal > 0 ? (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadTotal}
              </span>
            ) : (
              <MessageSquare className="h-3.5 w-3.5 text-brand-600 sm:hidden" />
            )}
          </div>
          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
            {threads.map((t) => {
              const active = t.id === activeThread?.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectThread(t.id)}
                  title={`${t.listingProject} (${t.buyerName})`}
                  className={`flex w-full items-center justify-center gap-2 px-1.5 py-2.5 text-left transition cursor-pointer sm:justify-start sm:px-2.5 ${
                    active ? 'bg-brand-50 border-l-2 border-brand-600' : 'hover:bg-white'
                  }`}
                >
                  <img
                    src={t.listingImage}
                    alt={t.listingProject}
                    className="h-9 w-9 shrink-0 rounded-lg object-cover"
                  />
                  <div className="hidden min-w-0 flex-1 sm:block">
                    <p className="truncate text-[11px] font-bold text-slate-900">
                      {t.listingProject}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {t.buyerName}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Chat Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Chat Header with Condo Mini-Card & Minus Collapse Button */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5">
            {activeThread && (
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <img
                  src={activeThread.listingImage}
                  alt={activeThread.listingProject}
                  className="h-10 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {activeThread.listingProject}
                    </p>
                    {relatedTx && (
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                          relatedTx.status === 'held'
                            ? 'bg-amber-100 text-amber-800'
                            : relatedTx.status === 'available' || relatedTx.status === 'withdrawn'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {relatedTx.status === 'held'
                          ? t("Escrow พักเงิน")
                          : relatedTx.status === 'available' || relatedTx.status === 'withdrawn'
                            ? t("ปล่อยเงินแล้ว")
                            : t("ตรวจสอบ")}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] font-semibold text-brand-700">
                    {formatBaht(activeThread.listingPrice)}
                    {activeThread.listingType === 'rent' ? t("/ด.") : ''} · {activeThread.buyerName}
                  </p>
                </div>
              </div>
            )}

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onOpenFullChat}
                title={t("เปิดหน้าแชทเต็ม")}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title={t("พับหน้าต่างแชท")}
                aria-label={t("พับหน้าต่างแชท")}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto bg-slate-50/70 p-3.5">
            {activeThread ? (
              <>
                {activeThread.messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-center text-[11px] font-semibold text-emerald-900"
                      >
                        <ShieldCheck className="mx-auto mb-0.5 h-3.5 w-3.5 text-emerald-500" />
                        {msg.text}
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
                        className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs shadow-xs ${
                          isMe
                            ? 'bg-brand-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <p
                          className={`text-[10px] font-bold ${
                            isMe ? 'text-brand-100' : 'text-slate-400'
                          }`}
                        >
                          {msg.senderName} · {msg.timestamp}
                        </p>
                        <p className="mt-0.5 leading-relaxed">{msg.text}</p>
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
                            onAcceptOffer={(msgId) =>
                              onAcceptOffer(activeThread.id, msgId)
                            }
                            onPayOffer={(msgId, amt) =>
                              onPayOfferEscrow(activeThread.id, msgId, amt)
                            }
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </>
            ) : (
              <p className="py-10 text-center text-xs text-slate-400">
                {t("ยังไม่มีประวัติแชท")}
              </p>
            )}
          </div>

          {/* Quick Actions Bar */}
          {activeThread && (
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setShowOfferModal(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <Tag className="h-3 w-3" />
                {t("ยื่นข้อเสนอ")}
              </button>

              {(!relatedTx || relatedTx.status === 'refunded') && (
                <button
                  type="button"
                  onClick={() => onPayEscrow(activeThread.id, suggestedDeposit)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-brand-700 cursor-pointer"
                >
                  <HandCoins className="h-3 w-3" />
                  {t("มัดจำ Escrow")}
                </button>
              )}

              {relatedTx?.status === 'held' && (
                <button
                  type="button"
                  onClick={() => onConfirmHandover(activeThread.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-brand-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {t("ทบทวนก่อนปล่อยเงิน")}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowScheduleModal(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <CalendarClock className="h-3 w-3" />
                {t("นัดดูห้อง")}
              </button>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              aria-label={t('ข้อความแชท')}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("พิมพ์ข้อความคุยกับคู่สัญญา...")}
              className="min-w-0 flex-1 rounded-xl border border-slate-400 bg-slate-50 px-3 py-2 text-base text-slate-900 focus:bg-white focus-visible:outline-2 focus-visible:outline-brand-800 sm:text-sm"
            />
            <button
              type="submit"
              aria-label={t('ส่งข้อความ')}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white hover:bg-brand-800 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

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

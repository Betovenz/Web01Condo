import { contentLanguage, useT } from '../i18n/language';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  HandCoins,
  Image,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  ShieldCheck,
  Smile,
  Tag,
  Video,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ChatThread, EscrowTransaction } from '../types/platform';
import { ESCROW_STATUS } from '../utils/escrow';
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
  const t = useT();
  const [messageText, setMessageText] = useState('');
  const frameRef = useRef<HTMLDivElement>(null);
  const threadListId = useId();
  const messagesRef = useRef<HTMLDivElement>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileScreen, setMobileScreen] = useState<'list' | 'room'>('list');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [isDealOpen, setIsDealOpen] = useState(false);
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

  useEffect(() => {
    const header = document.getElementById('site-header');
    const mobileNav = document.getElementById('mobile-site-nav');
    const frame = frameRef.current;
    if (!header || !frame) return;
    const updateHeight = () => {
      frame.style.setProperty('--chat-header-height', header.getBoundingClientRect().height + 'px');
      frame.style.setProperty('--chat-nav-height', (mobileNav?.getBoundingClientRect().height ?? 0) + 'px');
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    if (mobileNav) observer.observe(mobileNav);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const messages = messagesRef.current;
    if (messages) messages.scrollTop = messages.scrollHeight;
  }, [activeThread?.id, activeThread?.messages.length]);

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

  const dealPanel = activeThread && (
    <div className="space-y-3">
      <section aria-label={t("ยอดและสถานะดีล")} className="space-y-2 rounded-xl border border-brand-200 bg-brand-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900"><ShieldCheck size={16} className="shrink-0 text-brand-800" />{t(" เงินในระบบตัวกลาง")}</h3>
          {relatedTx && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ESCROW_STATUS[relatedTx.status].tone}`}>{t(ESCROW_STATUS[relatedTx.status].label)}</span>}
        </div>
        {relatedTx ? (
          <>
            <dl className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
              <div><dt className="text-xs text-slate-600">{relatedTx.status === 'refunded' ? t("ยอดคืนผู้ซื้อ") : t("ยอดชำระรวม")}</dt><dd className="text-xl font-bold tabular-nums text-brand-950">{formatBaht(relatedTx.amount)}</dd></div>
              {relatedTx.status !== 'refunded' && <div><dt className="text-xs text-slate-600">{t("ยอดสุทธิผู้ขาย")}</dt><dd className="text-base font-bold tabular-nums text-slate-900">{formatBaht(relatedTx.netAmount)}</dd></div>}
            </dl>
            <p className="listing-secondary text-slate-700">{t(ESCROW_STATUS[relatedTx.status].next)}</p>
          </>
        ) : <p className="listing-secondary text-slate-700">{t("ยังไม่วางเงินมัดจำ")}</p>}
      </section>

      {/* Anti-scam warning */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>
          {t("เพื่อความปลอดภัย กรุณาชำระเงินจอง/มัดจำผ่านปุ่ม ")}<strong>{t("ระบบกลาง CondoHub Escrow")}</strong>{t(" เท่านั้น ห้ามโอนเงินตรงนอกระบบก่อนตรวจรับห้อง")}
        </span>
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {(!relatedTx || relatedTx.status === 'refunded') && (
            <button
              type="button"
              onClick={() => {
                setIsDealOpen(false);
                onPayEscrow(activeThread.id, suggestedDeposit);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 cursor-pointer"
            >
              <HandCoins className="h-3.5 w-3.5" />
              {t("ชำระมัดจำเข้าตัวกลาง (")}{formatBaht(suggestedDeposit)})
            </button>
          )}

          {relatedTx?.status === 'held' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsDealOpen(false);
                  onConfirmHandover(activeThread.id);
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-800 px-3 py-1.5 text-sm font-bold text-white hover:bg-brand-900 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("ทบทวนก่อนปล่อยเงิน")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDealOpen(false);
                  onOpenDispute(activeThread.id);
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {t("เปิดข้อพิพาท")}
              </button>
            </>
          )}
        </div>

        {/* Trigger Centered Modals for Schedule Viewing & Make Offer */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsDealOpen(false);
              setShowScheduleModal(true);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            {t("นัดดูห้อง")}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsDealOpen(false);
              setShowOfferModal(true);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            <Tag className="h-3.5 w-3.5" />
            {t("ยื่นข้อเสนอ")}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={frameRef} className="seller-chat listing-typography flex min-w-0 overflow-hidden bg-white sm:rounded-2xl sm:border sm:border-slate-300 sm:shadow-sm">
      <aside
        aria-label={t('รายชื่อแชท')}
        className={`min-h-0 shrink-0 flex-col border-slate-200 bg-slate-50/70 sm:flex sm:border-r ${
          mobileScreen === 'list' ? 'flex w-full' : 'hidden'
        } ${isSidebarCollapsed ? 'sm:w-16' : 'sm:w-[36%] sm:max-w-52 lg:max-w-64'}`}
      >
        <div className={`flex min-h-14 shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-3 py-2 sm:px-2 ${isSidebarCollapsed ? 'sm:justify-center' : 'justify-between'}`}>
          <h2 className={`min-w-0 text-sm font-bold text-slate-900 sm:pl-1 ${isSidebarCollapsed ? 'sm:hidden' : ''}`}>{t('รายชื่อแชท')}</h2>
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(value => !value)}
            title={isSidebarCollapsed ? t('ขยายแถบรายชื่อแชท') : t('ย่อแถบรายชื่อแชท')}
            aria-label={isSidebarCollapsed ? t('ขยายแถบรายชื่อแชท') : t('ย่อแถบรายชื่อแชท')}
            aria-expanded={!isSidebarCollapsed}
            aria-controls={threadListId}
            className="hidden size-11 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800 sm:grid"
          >
            {isSidebarCollapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
          </button>
        </div>

        <ul id={threadListId} className="min-h-0 flex-1 divide-y divide-slate-200 overflow-y-auto overscroll-contain bg-white sm:bg-transparent">
          {threads.map((thread) => {
            const isActive = thread.id === activeThread?.id;
            const description = `${thread.buyerName} · ${thread.listingProject}`;
            const initial = Array.from(thread.buyerName.trim().replace(/^คุณ\s*/, ''))[0] || '?';
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <li key={thread.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectThread(thread.id);
                    setIsDealOpen(false);
                    setMobileScreen('room');
                  }}
                  title={description}
                  aria-label={thread.unreadCount ? description + ' · ' + t('ยังไม่ได้อ่าน {count} ข้อความ', { count: thread.unreadCount }) : description}
                  aria-pressed={isActive}
                  className={`relative flex min-h-14 w-full min-w-0 items-center gap-3 border-l-2 px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800 cursor-pointer ${isSidebarCollapsed ? 'sm:justify-center sm:p-2' : 'sm:gap-2 sm:px-2.5 sm:py-3'} ${isActive ? 'border-brand-700 bg-brand-50' : 'border-transparent hover:bg-slate-100'}`}
                >
                  <span aria-hidden="true" className={`relative grid size-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold sm:size-8 ${isActive ? 'bg-brand-700 text-white' : 'bg-brand-100 text-brand-900'}`}>
                    {initial}
                    {thread.unreadCount > 0 && <span className="absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-0.5 text-[9px] text-white">{thread.unreadCount}</span>}
                  </span>
                  <span className={`grid min-w-0 flex-1 gap-0.5 text-left ${isSidebarCollapsed ? 'sm:hidden' : ''}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span lang={contentLanguage(thread.buyerName)} className="truncate text-xs font-bold text-slate-950">{thread.buyerName}</span>
                      {lastMsg?.timestamp && <span className="shrink-0 text-[10px] text-slate-400 sm:hidden">{lastMsg.timestamp}</span>}
                    </span>
                    <span lang={contentLanguage(thread.listingProject)} className="truncate text-[11px] font-medium text-brand-800 sm:text-slate-600">{thread.listingProject}</span>
                    {lastMsg?.text && <span className="truncate text-[11px] text-slate-500 sm:hidden">{lastMsg.text}</span>}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Right: Active Chat Room + Escrow Bar */}
      {activeThread ? (
        <div className={`min-h-0 min-w-0 flex-1 flex-col sm:flex ${mobileScreen === 'room' ? 'flex' : 'hidden'}`}>
          {/* Chat Header + Condo Card Summary */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-2.5 py-2 sm:gap-3 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileScreen('list')}
                aria-label={t('กลับไปรายชื่อแชท')}
                className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-slate-200/70 cursor-pointer sm:hidden"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <img
                src={activeThread.listingImage}
                alt=""
                className="h-10 w-12 shrink-0 rounded-xl object-cover sm:h-11 sm:w-14"
              />
              <div className="min-w-0">
                <h2 lang={contentLanguage(activeThread.buyerName)} className="text-sm font-bold text-slate-900 wrap-anywhere sm:text-base">
                  {activeThread.buyerName}
                </h2>
                <p className="text-xs font-semibold text-brand-800 wrap-anywhere">
                  <span lang={contentLanguage(activeThread.listingProject)}>{activeThread.listingProject}</span> · {formatBaht(activeThread.listingPrice)}
                  {activeThread.listingType === 'rent' ? t(" / เดือน") : ''}
                </p>
              </div>
            </div>

          </div>

          <div className="relative shrink-0 border-b border-brand-200 bg-brand-50">
            <button
              type="button"
              aria-expanded={isDealOpen}
              onClick={() => setIsDealOpen((prev) => !prev)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-sm font-bold text-brand-900 hover:bg-brand-100/60 sm:px-5"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck size={17} className="shrink-0" />
                <span>{t("รายละเอียดดีล")}</span>
              </span>
              <span className="flex items-center gap-1.5">
                {relatedTx && (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${ESCROW_STATUS[relatedTx.status].tone}`}>
                    {t(ESCROW_STATUS[relatedTx.status].label)}
                  </span>
                )}
                {isDealOpen ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
              </span>
            </button>
            {isDealOpen && (
              <div className="absolute inset-x-0 top-full z-20 max-h-[62dvh] overflow-y-auto overscroll-contain border-b border-slate-200 bg-white p-3 shadow-xl sm:px-5">
                {dealPanel}
              </div>
            )}
          </div>

          {/* Messages */}
          <div ref={messagesRef} role="log" aria-label={t("ข้อความแชท")} tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain bg-slate-50/60 p-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800 sm:p-5">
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
              const senderInitial = Array.from(msg.senderName.trim().replace(/^คุณ\s*/, ''))[0] || '?';
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <span
                      aria-hidden="true"
                      className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700"
                    >
                      {senderInitial}
                    </span>
                  )}
                  <div
                    className={`min-w-0 ${msg.offerAmount ? 'max-w-[85%] sm:max-w-[74%]' : 'max-w-[76%] sm:max-w-[68%]'} rounded-2xl px-3.5 py-2.5 text-sm wrap-anywhere shadow-xs sm:px-4 ${
                      isMe
                        ? 'rounded-br-sm bg-brand-600 text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p
                      className={`flex items-center gap-1.5 text-[10px] font-bold ${
                        isMe ? 'justify-end text-brand-100' : 'text-slate-500'
                      }`}
                    >
                      <span>{isMe ? t('คุณ') : msg.senderName}</span>
                      {!isMe && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">
                          {t('ลูกค้า')}
                        </span>
                      )}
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
                    <p
                      className={`mt-1 text-[10px] ${
                        isMe ? 'text-right text-brand-100/90' : 'text-left text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message Input */}
          <div className="relative shrink-0 border-t border-slate-200 bg-white px-2 py-1.5 sm:px-4 sm:py-2">
            {showStickerPicker && (
              <div className="absolute bottom-full left-2 right-2 z-20 mb-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl sm:left-4 sm:right-auto sm:w-72">
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-slate-600">{t('สติ๊กเกอร์ (ตัวอย่าง)')}</span>
                  <button
                    type="button"
                    onClick={() => setShowStickerPicker(false)}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {t('ปิด')}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    '👍 สนใจครับ',
                    '🏠 นัดดูห้องได้',
                    '✨ ห้องสวยมาก',
                    '📍 ขอพิกัดหน่อย',
                    '🤝 ตกลงตามนี้',
                    '🙏 ขอบคุณครับ',
                  ].map((sticker) => (
                    <button
                      key={sticker}
                      type="button"
                      onClick={() => {
                        onSendMessage(activeThread.id, sticker);
                        setShowStickerPicker(false);
                      }}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-2 py-2 text-center text-[11px] font-semibold text-slate-800 hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                    >
                      {sticker}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="flex items-center gap-1 sm:gap-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setShowStickerPicker(false);
                  onSendMessage(activeThread.id, '📷 [แนบรูปภาพห้องตัวอย่าง]');
                }}
                title={t('แนบรูปภาพ')}
                aria-label={t('แนบรูปภาพ')}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-brand-700 cursor-pointer"
              >
                <Image className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowStickerPicker(false);
                  onSendMessage(activeThread.id, '🎬 [แนบวิดีโอพาชมห้อง]');
                }}
                title={t('แนบวิดีโอ')}
                aria-label={t('แนบวิดีโอ')}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-brand-700 cursor-pointer"
              >
                <Video className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowStickerPicker((prev) => !prev)}
                title={t('สติ๊กเกอร์')}
                aria-label={t('สติ๊กเกอร์')}
                aria-expanded={showStickerPicker}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition cursor-pointer ${
                  showStickerPicker
                    ? 'bg-brand-100 text-brand-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-brand-700'
                }`}
              >
                <Smile className="h-4 w-4" />
              </button>

              <input
                type="text"
                aria-label={t("ข้อความแชท")}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={t("พิมพ์ข้อความ...")}
                className="h-9 min-w-0 flex-1 rounded-full border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t("ส่งข้อความ")}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand-700 text-sm font-bold text-white hover:bg-brand-800 cursor-pointer sm:w-auto sm:px-4"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">{t("ส่ง")}</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className={`flex-1 items-center justify-center text-sm text-slate-500 sm:flex ${mobileScreen === 'room' ? 'flex' : 'hidden'}`}>
          {t("ยังไม่มีห้องแชท กด \"ทักแชทผู้ลงประกาศ\" จากหน้าคอนโดได้เลย")}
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

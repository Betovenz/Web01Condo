import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  HandCoins,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { INITIAL_CHAT_THREADS, INITIAL_ESCROW_TXS } from '../data/platformMock';
import { useT } from '../i18n/language';
import type { ChatThread, EscrowTransaction } from '../types/platform';
import { ESCROW_STATUS } from '../utils/escrow';
import { formatBaht } from '../utils/format';

type MobileChatVariant = 1 | 2 | 3 | 4;

const designs = [
  { id: 1, name: 'แยกหน้ารายชื่อ / ห้องแชท (LINE Style)', desc: 'เปิดมาเห็นรายชื่อแชทเต็มจอ แตะแล้วเข้าห้องแชทเต็มหน้าจอ พร้อมปุ่มย้อนกลับ' },
  { id: 2, name: 'แถบผู้ซื้อแนวนอนด้านบน (Story Switcher)', desc: 'สลับห้องแชทจากแถบวงกลมด้านบน พื้นที่ด้านล่างเป็นห้องแชทเต็มความกว้าง' },
  { id: 3, name: 'แชทเต็มจอ + ลิ้นชักล่าง (Bottom Sheet)', desc: 'แชทเต็มพื้นที่สูงสุด กดสลับห้องหรือเปิดดีล Escrow ผ่านลิ้นชักด้านล่าง' },
  { id: 4, name: '3 แท็บสลับ รายชื่อ / แชท / ดีล (Segmented)', desc: 'แบ่ง 3 แท็บชัดเจน ไม่เบียดกันบนจอมือถือ อ่านง่าย กดสะดวก' },
] as const;

function readVariant(): MobileChatVariant {
  const id = Number(new URLSearchParams(location.search).get('variant'));
  return designs.find((d) => d.id === id)?.id ?? 1;
}

function getInitial(name: string) {
  return Array.from(name.trim().replace(/^คุณ\s*/, ''))[0] || '?';
}

export function MobileChatDesignPreview() {
  const t = useT();
  const [variant, setVariant] = useState<MobileChatVariant>(readVariant);
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [escrowTxs] = useState<EscrowTransaction[]>(INITIAL_ESCROW_TXS);
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_CHAT_THREADS[0]?.id ?? '');
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Variant 1: list vs room
  const [v1Screen, setV1Screen] = useState<'list' | 'room'>('list');
  const [v1DealExpanded, setV1DealExpanded] = useState(false);

  // Variant 2: collapsible deal banner
  const [v2DealExpanded, setV2DealExpanded] = useState(false);

  // Variant 3: bottom sheets
  const [v3Sheet, setV3Sheet] = useState<'threads' | 'deal' | null>(null);

  // Variant 4: 3 segmented tabs
  const [v4Tab, setV4Tab] = useState<'threads' | 'room' | 'deal'>('room');

  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = t('พรีวิวหน้าแชทมือถือ (4 แบบ)') + ' | CondoHub';
    const onPopState = () => setVariant(readVariant());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [t]);

  const activeThread = threads.find((item) => item.id === activeThreadId) ?? threads[0];
  const relatedTx = activeThread?.escrowTxId
    ? escrowTxs.find((tx) => tx.id === activeThread.escrowTxId)
    : escrowTxs.find((tx) => tx.listingId === activeThread?.listingId);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [variant, activeThread?.id, activeThread?.messages.length, v1Screen, v4Tab]);

  const filteredThreads = threads.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      item.buyerName.toLowerCase().includes(q) ||
      item.listingProject.toLowerCase().includes(q)
    );
  });

  const totalUnread = threads.reduce((sum, item) => sum + item.unreadCount, 0);

  const selectThread = (id: string) => {
    setActiveThreadId(id);
    setThreads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unreadCount: 0 } : item))
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !messageText.trim()) return;
    const nextText = messageText.trim();
    setMessageText('');
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              messages: [
                ...item.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'seller',
                  senderName: item.sellerName,
                  text: nextText,
                  timestamp: 'เมื่อสักครู่',
                },
              ],
            }
          : item
      )
    );
  };

  const renderMessages = () => (
    <div
      ref={messagesRef}
      className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain bg-slate-50/70 p-3"
    >
      {activeThread?.messages.map((msg) => {
        const isMe = msg.sender === 'seller';
        const isSystem = msg.sender === 'system';
        if (isSystem) {
          return (
            <div key={msg.id} className="flex justify-center">
              <div className="max-w-[90%] rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-center text-[11px] font-medium text-brand-900">
                {msg.text}
              </div>
            </div>
          );
        }
        return (
          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-2xs ${
                isMe
                  ? 'rounded-br-sm bg-brand-600 text-white'
                  : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
              }`}
            >
              {msg.offerAmount && (
                <div
                  className={`mb-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    isMe ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  <Tag className="h-3 w-3" />
                  {t('ข้อเสนอราคา:')} {formatBaht(msg.offerAmount)}
                </div>
              )}
              <p className="wrap-break-word">{msg.text}</p>
              <span
                className={`mt-1 block text-right text-[10px] ${
                  isMe ? 'text-brand-100' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderComposer = (showQuickChips = true) => (
    <div className="shrink-0 border-t border-slate-200 bg-white p-2.5">
      {showQuickChips && (
        <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setMessageText('ห้องยังว่างครับ สะดวกนัดดูห้องวันไหนดีครับ?')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-800 hover:bg-brand-100 cursor-pointer"
          >
            <CalendarClock className="h-3 w-3" />
            {t('นัดดูห้อง')}
          </button>
          <button
            type="button"
            onClick={() => setMessageText('ยินดีรับข้อเสนอครับ สามารถวางมัดจำผ่านระบบกลางได้เลย')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Tag className="h-3 w-3" />
            {t('ยื่นข้อเสนอ')}
          </button>
          <button
            type="button"
            onClick={() => setMessageText('ส่งลิงก์ชำระมัดจำผ่าน CondoHub Escrow ให้แล้วครับ')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
          >
            <HandCoins className="h-3 w-3" />
            {t('ชำระมัดจำ')}
          </button>
        </div>
      )}
      <form onSubmit={handleSend} className="flex items-center gap-1.5">
        <input
          type="text"
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          placeholder={t('พิมพ์ข้อความถึงผู้สนใจ...')}
          className="h-10 min-w-0 flex-1 rounded-full border border-slate-300 bg-slate-50 px-3.5 text-xs text-slate-900 focus:border-brand-600 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t('ส่งข้อความ')}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-xs hover:bg-brand-700 cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );

  const renderDealCard = () => (
    <div className="space-y-3 p-3">
      {activeThread && (
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5">
          <img
            src={activeThread.listingImage}
            alt=""
            className="h-12 w-14 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">{activeThread.listingProject}</p>
            <p className="text-xs font-extrabold text-brand-700">
              {formatBaht(activeThread.listingPrice)}
              {activeThread.listingType === 'rent' ? t(' / เดือน') : ''}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-brand-700" />
            {t('เงินในระบบตัวกลาง')}
          </span>
          {relatedTx && (
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ESCROW_STATUS[relatedTx.status].tone}`}>
              {t(ESCROW_STATUS[relatedTx.status].label)}
            </span>
          )}
        </div>
        {relatedTx ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] text-slate-600">{t('ยอดชำระรวม')}</p>
                <p className="text-lg font-extrabold tabular-nums text-brand-950">{formatBaht(relatedTx.amount)}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-600">{t('ยอดสุทธิผู้ขาย')}</p>
                <p className="text-sm font-bold tabular-nums text-slate-900">{formatBaht(relatedTx.netAmount)}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-700">{t(ESCROW_STATUS[relatedTx.status].next)}</p>
          </>
        ) : (
          <p className="text-xs text-slate-700">{t('ยังไม่วางเงินมัดจำ')}</p>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>{t('ชำระมัดจำผ่านระบบกลาง CondoHub Escrow เท่านั้น ห้ามโอนตรงนอกระบบ')}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3 text-xs font-bold text-white cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {relatedTx?.status === 'held' ? t('ปล่อยเงินดีล') : t('ชำระมัดจำ')}
        </button>
        <button
          type="button"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 cursor-pointer"
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {t('นัดดูห้อง')}
        </button>
      </div>
    </div>
  );

  const renderThreadRows = (onPick: (id: string) => void) => (
    <div className="min-h-0 flex-1 overflow-y-auto bg-white">
      <div className="sticky top-0 z-10 border-b border-slate-100 bg-white p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('ค้นหาชื่อผู้ซื้อหรือโครงการ...')}
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 focus:border-brand-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {filteredThreads.map((thread) => {
          const isActive = thread.id === activeThread?.id;
          const lastMsg = thread.messages[thread.messages.length - 1];
          const tx = thread.escrowTxId
            ? escrowTxs.find((x) => x.id === thread.escrowTxId)
            : escrowTxs.find((x) => x.listingId === thread.listingId);
          return (
            <li key={thread.id}>
              <button
                type="button"
                onClick={() => onPick(thread.id)}
                className={`flex w-full items-center gap-3 px-3 py-3 text-left transition cursor-pointer ${
                  isActive ? 'bg-brand-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={thread.listingImage}
                    alt=""
                    className="h-12 w-12 rounded-2xl object-cover"
                  />
                  {thread.unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {thread.unreadCount}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-slate-900">{thread.buyerName}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">{lastMsg?.timestamp}</span>
                  </div>
                  <p className="truncate text-[11px] font-semibold text-brand-700">
                    {thread.listingProject} · {formatBaht(thread.listingPrice)}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] text-slate-500">{lastMsg?.text}</p>
                    {tx && (
                      <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${ESCROW_STATUS[tx.status].tone}`}>
                        {t(ESCROW_STATUS[tx.status].label)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const activeDesign = designs.find((d) => d.id === variant) ?? designs[0];

  return (
    <main className="listing-typography min-h-screen bg-slate-100 pb-10">
      <header className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold text-slate-900">{t('พรีวิวหน้าแชทมือถือ (4 แบบให้เลือก)')}</p>
            <p className="text-xs text-slate-600">{t(activeDesign.desc)}</p>
          </div>
          <a href="/" className="inline-flex min-h-11 items-center font-bold text-brand-800 hover:underline">
            {t('กลับหน้าเว็บหลัก')}
          </a>
        </div>

        <nav aria-label={t('เลือกแบบหน้าแชทมือถือ')} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {designs.map((design) => (
            <a
              key={design.id}
              href={`?variant=${design.id}`}
              aria-current={variant === design.id ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                variant === design.id
                  ? 'border-brand-800 bg-brand-800 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-brand-950 hover:bg-brand-50'
              }`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (variant === design.id) return;
                history.pushState(null, '', `?variant=${design.id}`);
                setVariant(design.id);
              }}
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                  variant === design.id ? 'bg-white text-brand-900' : 'bg-brand-100 text-brand-900'
                }`}
              >
                {design.id}
              </span>
              <span className="leading-snug">{t(design.name)}</span>
            </a>
          ))}
        </nav>
      </header>

      {/* Mobile Viewport Simulator */}
      <section className="mx-auto max-w-[390px] px-2 sm:px-0">
        <div className="relative flex h-[660px] flex-col overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-white shadow-2xl">
          {/* VARIANT 1: Master-Detail (LINE Style) */}
          {variant === 1 && (
            v1Screen === 'list' ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-brand-600" />
                    <h2 className="text-sm font-bold text-slate-900">{t('แชททั้งหมด')}</h2>
                    {totalUnread > 0 && (
                      <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {totalUnread}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">{threads.length} {t('ห้อง')}</span>
                </div>
                {renderThreadRows((id) => {
                  selectThread(id);
                  setV1Screen('room');
                })}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-2.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => setV1Screen('list')}
                    aria-label={t('กลับไปรายชื่อแชท')}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <img
                    src={activeThread?.listingImage}
                    alt=""
                    className="h-9 w-9 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{activeThread?.buyerName}</p>
                    <p className="truncate text-[11px] font-semibold text-brand-700">
                      {activeThread?.listingProject} · {activeThread ? formatBaht(activeThread.listingPrice) : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setV1DealExpanded((p) => !p)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-[11px] font-bold text-brand-800 cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t('ดีล')}
                    {v1DealExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                </div>
                {v1DealExpanded && (
                  <div className="max-h-72 overflow-y-auto border-b border-slate-200 bg-slate-50">
                    {renderDealCard()}
                  </div>
                )}
                {renderMessages()}
                {renderComposer()}
              </>
            )
          )}

          {/* VARIANT 2: Top Story-Bar Switcher */}
          {variant === 2 && (
            <>
              <div className="border-b border-slate-200 bg-white px-3 pt-2.5 pb-2">
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {threads.map((thread) => {
                    const isActive = thread.id === activeThread?.id;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => selectThread(thread.id)}
                        className="flex w-16 shrink-0 flex-col items-center gap-1 cursor-pointer"
                      >
                        <div className={`relative rounded-2xl p-0.5 ${isActive ? 'ring-2 ring-brand-600' : 'opacity-75'}`}>
                          <div className="grid h-11 w-11 place-items-center rounded-[14px] bg-brand-100 text-sm font-extrabold text-brand-900">
                            {getInitial(thread.buyerName)}
                          </div>
                          {thread.unreadCount > 0 && (
                            <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                              {thread.unreadCount}
                            </span>
                          )}
                        </div>
                        <span className={`w-full truncate text-center text-[10px] ${isActive ? 'font-bold text-brand-800' : 'text-slate-600'}`}>
                          {thread.buyerName.replace(/\s*\(.*\)/, '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-brand-50/70 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">{activeThread?.listingProject}</p>
                  <p className="text-[11px] font-semibold text-brand-800">
                    {activeThread ? formatBaht(activeThread.listingPrice) : ''}
                    {relatedTx ? ` · ${t(ESCROW_STATUS[relatedTx.status].label)}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setV2DealExpanded((p) => !p)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-700 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {v2DealExpanded ? t('ซ่อนดีล') : t('ดูดีล')}
                </button>
              </div>
              {v2DealExpanded && (
                <div className="max-h-72 overflow-y-auto border-b border-slate-200 bg-slate-50">
                  {renderDealCard()}
                </div>
              )}
              {renderMessages()}
              {renderComposer()}
            </>
          )}

          {/* VARIANT 3: Full-Screen + Bottom Sheet */}
          {variant === 3 && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setV3Sheet('threads')}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-slate-100 px-2.5 py-1.5 text-left hover:bg-slate-200 cursor-pointer"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-700 text-xs font-bold text-white">
                    {activeThread ? getInitial(activeThread.buyerName) : '?'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{activeThread?.buyerName}</p>
                    <p className="truncate text-[10px] text-slate-600">{activeThread?.listingProject}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                </button>

                <button
                  type="button"
                  onClick={() => setV3Sheet('deal')}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-2.5 text-xs font-bold text-brand-800 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t('ดีล')}</span>
                </button>
              </div>

              {renderMessages()}
              {renderComposer()}

              {v3Sheet && (
                <div className="absolute inset-0 z-20 flex flex-col justify-end bg-slate-950/45">
                  <div className="flex max-h-[78%] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        {v3Sheet === 'threads' ? t('สลับห้องแชท') : t('รายละเอียดดีล & Escrow')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setV3Sheet(null)}
                        aria-label={t('ปิด')}
                        className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {v3Sheet === 'threads'
                      ? renderThreadRows((id) => {
                          selectThread(id);
                          setV3Sheet(null);
                        })
                      : <div className="overflow-y-auto">{renderDealCard()}</div>}
                  </div>
                </div>
              )}
            </>
          )}

          {/* VARIANT 4: 3-Tab Segmented Workspace */}
          {variant === 4 && (
            <>
              <div className="border-b border-slate-200 bg-white p-2.5">
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setV4Tab('threads')}
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                      v4Tab === 'threads' ? 'bg-white text-brand-800 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{t('รายชื่อ')} ({threads.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setV4Tab('room')}
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                      v4Tab === 'room' ? 'bg-white text-brand-800 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{t('แชท')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setV4Tab('deal')}
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                      v4Tab === 'deal' ? 'bg-white text-brand-800 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{t('ดีล')}</span>
                  </button>
                </div>
              </div>

              {v4Tab === 'threads' &&
                renderThreadRows((id) => {
                  selectThread(id);
                  setV4Tab('room');
                })}

              {v4Tab === 'room' && (
                <>
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{activeThread?.buyerName}</p>
                      <p className="truncate text-[11px] text-brand-700">{activeThread?.listingProject}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setV4Tab('deal')}
                      className="shrink-0 rounded-lg bg-brand-100 px-2 py-1 text-[11px] font-bold text-brand-800 cursor-pointer"
                    >
                      {relatedTx ? t(ESCROW_STATUS[relatedTx.status].label) : t('ดูดีล')}
                    </button>
                  </div>
                  {renderMessages()}
                  {renderComposer()}
                </>
              )}

              {v4Tab === 'deal' && <div className="flex-1 overflow-y-auto bg-slate-50">{renderDealCard()}</div>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

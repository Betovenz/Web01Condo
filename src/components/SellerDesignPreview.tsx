import { ArrowLeft, ArrowRight, BadgeCheck, BarChart3, Building2, Check, ChevronDown, Coins, Crown, Megaphone, MessageCircle, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOOST_PACKAGES, TIER_CONFIGS } from '../data/platformMock';
import './SellerDesignPreview.css';

const screens = {
  packages: { label: 'แพ็กเกจ', icon: Crown, options: ['Premium Gold', 'เทียบสิทธิ์', 'แนะนำตามโควตา', 'เลือกตามทีม'] },
  chat: { label: 'แชท', icon: MessageCircle, options: ['กล่องข้อความ', 'แชทพร้อมสรุปดีล', 'โหมดสนทนา', 'โต๊ะทำงานดีล'] },
  ads: { label: 'โฆษณา', icon: Megaphone, options: ['สร้างทีละขั้น', 'เห็นตัวอย่างก่อนโปรโมต', 'ภาพรวมแคมเปญ', 'เปรียบเทียบความคุ้ม'] },
  profile: { label: 'โปรไฟล์', icon: UserRound, options: ['พอร์ตผู้ลงประกาศ', 'ศูนย์จัดการบัญชี', 'ความพร้อมของบัญชี', 'หน้าร้านเอเจนซี่'] },
};

type Screen = keyof typeof screens;
const screenKeys = Object.keys(screens) as Screen[];
const variants = [1, 2, 3, 4];
const banners = '/images/demo-banners/';
const number = new Intl.NumberFormat('th-TH');
const baht = (value: number) => '฿' + number.format(value);
const profileExample = 'Blue Quarter Property';

function previewHref(screen: Screen, variant: number) {
  return '?page=' + screen + '&variant=' + variant;
}

function currentPreview() {
  const query = new URLSearchParams(location.search);
  const page = query.get('page') as Screen;
  const variant = Number(query.get('variant'));
  return { screen: screenKeys.includes(page) ? page : 'packages' as Screen, variant: variants.includes(variant) ? variant : 1 };
}

export function SellerDesignPreview() {
  const [{ screen, variant }, setPreview] = useState(currentPreview);

  useEffect(() => {
    document.documentElement.lang = 'th';
    document.title = 'พรีวิวดีไซน์ผู้ลงประกาศ | CondoHub';
    const followHistory = () => setPreview(currentPreview());
    window.addEventListener('popstate', followHistory);
    return () => window.removeEventListener('popstate', followHistory);
  }, []);

  function select(event: React.MouseEvent<HTMLAnchorElement>, nextScreen: Screen, nextVariant: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (nextScreen === screen && nextVariant === variant) return;
    history.pushState(null, '', previewHref(nextScreen, nextVariant));
    setPreview({ screen: nextScreen, variant: nextVariant });
  }

  return (
    <main className="seller-design">
      <div className="sd-shell">
        <header className="sd-toolbar">
          <div className="sd-topline">
            <h1><span className="sd-brand"><Building2 size={19} /> CondoHub</span><span>พรีวิวดีไซน์ผู้ลงประกาศ</span></h1>
            <a className="sd-return" href="/Premium"><ArrowLeft size={15} /> <span>กลับเว็บ</span></a>
          </div>
          <nav className="sd-nav" aria-label="เลือกหน้า">
            {screenKeys.map(key => {
              const { label, icon: Icon } = screens[key];
              return <a key={key} href={previewHref(key, 1)} aria-current={screen === key ? 'page' : undefined} onClick={event => select(event, key, 1)}><Icon size={16} /><span>{label}</span></a>;
            })}
          </nav>
          <nav className="sd-options" aria-label="เลือกแบบ">
            {screens[screen].options.map((label, index) => <a key={label} href={previewHref(screen, index + 1)} aria-current={variant === index + 1 ? 'page' : undefined} onClick={event => select(event, screen, index + 1)}><span>{index + 1}</span>{label}</a>)}
          </nav>
        </header>
        <section className={'sd-preview sd-' + screen + '-' + variant} aria-label={screens[screen].label + ' แบบ ' + variant} key={screen + variant}>
          {screen === 'packages' && <Packages variant={variant} />}
          {screen === 'chat' && <Chat variant={variant} />}
          {screen === 'ads' && <Ads variant={variant} />}
          {screen === 'profile' && <Profile variant={variant} />}
        </section>
      </div>
    </main>
  );
}

const planNames = ['Free', 'Pro', 'Premium'];
const planAudience = ['เจ้าของห้องที่เพิ่งเริ่ม', 'ผู้ดูแลประกาศหลายห้อง', 'เอเจนซี่และทีมขาย'];
const planFeatures = [
  { label: 'ประกาศที่เปิดได้', value: (plan: typeof TIER_CONFIGS[number]) => plan.id === 'premium' ? 'ไม่จำกัด' : plan.maxListings + ' ห้อง' },
  { label: 'Spotlight ที่รวมในแพ็ก', value: (plan: typeof TIER_CONFIGS[number]) => plan.freeBoostPerMonth + ' ครั้ง/เดือน' },
  { label: 'ค่าธรรมเนียมระบบกลาง', value: (plan: typeof TIER_CONFIGS[number]) => plan.escrowFeePercent + '%' },
];

function Packages({ variant }: { variant: number }) {
  const [selected, setSelected] = useState(2);
  const [review, setReview] = useState(false);
  const [teamSize, setTeamSize] = useState('agency');
  const highlighted = variant === 3 || teamSize === 'small' ? 1 : teamSize === 'solo' ? 0 : 2;
  const planOrder = variant === 1 ? [2, 0, 1] : variant === 3 ? [1, 0, 2] : [0, 1, 2];
  const plan = TIER_CONFIGS[selected];
  const headings = ['สิทธิ์ที่โตไปกับธุรกิจคอนโด', 'เห็นทุกสิทธิ์ก่อนเลือกแพ็กเกจ', 'มีห้องเพิ่ม? ขยายโควตาให้พอดี', 'แพ็กเกจสำหรับวิธีทำงานของคุณ'];

  function choose(index: number) {
    setSelected(index);
    setReview(true);
  }

  return <>
    <header className="sd-plan-hero">
      <div>
        <span className="sd-pill sd-gold"><Crown size={16} /> แพ็กเกจ CondoHub</span>
        <h2>{headings[variant - 1]}</h2>
        <p>{variant === 2 ? 'เทียบโควตา ค่าธรรมเนียม และสิทธิ์โปรโมตในจุดเดียว' : variant === 3 ? 'บัญชีตัวอย่างใช้โควตา Free ครบแล้ว 2 จาก 2 ห้อง' : 'ลงประกาศ จัดการดีล และเพิ่มการมองเห็นในแพ็กที่เหมาะกับคุณ'}</p>
      </div>
      {variant === 3 ? <div className="sd-quota"><span>โควตาประกาศ</span><strong>2 / 2 ห้อง</strong><progress value={2} max={2} aria-label="ใช้โควตาประกาศ 2 จาก 2 ห้อง" /></div> : <span className="sd-crown-art" aria-hidden="true"><Crown /></span>}
    </header>
    {variant === 4 && <div className="sd-personas" role="group" aria-label="รูปแบบทีม">
      {[['solo', 'ลงประกาศเอง'], ['small', 'ดูแลหลายห้อง'], ['agency', 'ทำงานเป็นทีม']].map(([id, label]) => <button key={id} type="button" aria-pressed={teamSize === id} onClick={() => { setTeamSize(id); setReview(false); }}>{label}</button>)}
    </div>}
    {variant === 2 ? <table className="sd-plan-table">
      <caption className="sd-invisible">เปรียบเทียบแพ็กเกจสมาชิก</caption>
      <thead><tr><th scope="col">สิทธิ์</th>{TIER_CONFIGS.map((item, index) => <th scope="col" key={item.id}>{planNames[index]}<span>{baht(item.priceMonthly)}/เดือน</span></th>)}</tr></thead>
      <tbody>{planFeatures.map(feature => <tr key={feature.label}><th scope="row">{feature.label}</th>{TIER_CONFIGS.map(item => <td key={item.id}>{feature.value(item)}</td>)}</tr>)}
      <tr><th scope="row">เลือกแพ็ก</th>{TIER_CONFIGS.map((item, index) => <td key={item.id}><button className="sd-button" onClick={() => choose(index)} aria-label={'ดูสรุป ' + planNames[index]}>เลือก</button></td>)}</tr></tbody>
    </table> : <div className="sd-plan-grid">
      {planOrder.map(index => <article key={TIER_CONFIGS[index].id} className={'sd-card sd-plan ' + (index === highlighted ? 'sd-featured' : '')} data-plan={TIER_CONFIGS[index].id}>
        <div className="sd-plan-icon">{index === 2 ? <Crown /> : index === 1 ? <Sparkles /> : <Building2 />}</div>
        <div><h3>{planNames[index]}</h3><p>{planAudience[index]}</p></div>
        <div className="sd-price">{baht(TIER_CONFIGS[index].priceMonthly)} <small>/เดือน</small></div>
        {index === 2 && variant === 1 && <div className="sd-promo"><span className="sd-pill sd-gold">ตัวอย่างโปร −20%</span><span>{baht(1032)} เดือนแรก</span></div>}
        {index === highlighted && variant !== 1 && <span className="sd-pill sd-gold">แนะนำสำหรับคุณ</span>}
        <ul className="sd-checklist">{planFeatures.map(feature => <li key={feature.label}><Check size={15} /> <span>{feature.label} <strong>{feature.value(TIER_CONFIGS[index])}</strong></span></li>)}</ul>
        <button className={'sd-button ' + (index === highlighted ? 'sd-primary' : '')} onClick={() => choose(index)}>ดูสรุป {planNames[index]} <ArrowRight size={16} /></button>
      </article>)}
    </div>}
    {review && <div className="sd-review" role="status"><strong>{planNames[selected]} · {baht(plan.priceMonthly)}/เดือน</strong><p>{variant === 1 && selected === 2 ? 'ราคาโปรตัวอย่าง ฿1,032 สำหรับเดือนแรก จากนั้น ฿1,290/เดือน · พรีวิวเท่านั้น' : 'เปิดประกาศได้ ' + planFeatures[0].value(plan) + ' · ตัวอย่างก่อนสมัคร'}</p></div>}
  </>;
}

const threads = [
  { name: 'Ashton Asoke', guest: 'คุณธนากร', photo: 'carousel-ari.webp', amount: 50000, net: 48000, message: 'สวัสดีครับ ห้องชั้น 28 ยังนัดเข้าชมได้ไหมครับ', reply: 'ยังว่างค่ะ นัดดูห้องวันเสาร์ได้ค่ะ' },
  { name: 'Rhythm Ekkamai', guest: 'คุณพิมพ์ชนก', photo: 'rent.webp', amount: 78000, net: 74880, message: 'สนใจเช่าห้องนี้ค่ะ อยากทราบวันพร้อมเข้าอยู่', reply: 'ห้องพร้อมเข้าอยู่ต้นเดือนหน้าค่ะ' },
];

function Chat({ variant }: { variant: number }) {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<string[][]>([[], []]);
  const [inbox, setInbox] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const thread = threads[index];
  const headings = ['กล่องข้อความ', 'แชทและดีล', 'สนทนา', 'โต๊ะทำงานแชท'];
  const threadList = threads.map((item, i) => <button key={item.name} className="sd-thread" aria-pressed={i === index} onClick={() => { setIndex(i); setDraft(''); setInbox(false); }}>
    <img src={banners + item.photo} alt="" /><span><strong>{item.name}</strong><small>{item.guest}</small></span>{i === 0 && <span className="sd-unread" aria-label="ยังไม่ได้อ่าน">1</span>}
  </button>);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = messages[index].length ? scroll.current.scrollHeight : 0;
  }, [index, messages]);

  const money = <div className="sd-money"><div><small>ยอดชำระรวม</small><strong>{baht(thread.amount)}</strong></div><div><small>ยอดสุทธิผู้ขาย</small><strong>{baht(thread.net)}</strong></div></div>;
  return <div className="sd-chat-frame">
    {variant !== 3 && <aside className={'sd-inbox ' + (inbox ? 'sd-inbox-open' : '')} aria-label="รายการแชท"><h2>{headings[variant - 1]}</h2>{threadList}</aside>}
    <div className="sd-chat-pane">
      <header className="sd-chat-header">
        <div className="sd-chat-title">
          <img src={banners + thread.photo} alt="" />
          <div><h2>{thread.name}</h2><p>{thread.guest} · ผู้สนใจห้อง</p></div>
          {variant !== 3 && <button type="button" className="sd-button sd-mobile-inbox" aria-expanded={inbox} onClick={() => setInbox(!inbox)}>{inbox ? 'ปิดรายการ' : 'แชททั้งหมด'}</button>}
          {variant === 3 && <label className="sd-thread-picker"><span className="sd-invisible">เลือกห้องสนทนา</span><select value={index} onChange={event => { setIndex(Number(event.target.value)); setDraft(''); }}>{threads.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}</select></label>}
        </div>
        {variant === 2 && <div className="sd-deal-banner"><ShieldCheck size={19} /><strong>พักเงินรอตรวจรับ</strong><span>{baht(thread.amount)}</span></div>}
      </header>
      <div ref={scroll} className="sd-chat-scroll" tabIndex={0} role="region" aria-label="ข้อความสนทนา">
        <p className="sd-chat-date">วันนี้</p>
        {(variant === 2 || variant === 4) && <details className="sd-deal-detail"><summary><ShieldCheck size={17} /> {variant === 2 ? 'ดูรายละเอียดเงินในระบบกลาง' : 'รายละเอียดดีล'} <ChevronDown size={15} /></summary>{money}</details>}
        <div className="sd-bubble"><small>{thread.guest} · 19:40</small><p>{thread.message}</p></div>
        <div className="sd-bubble sd-own"><small>คุณ · 19:42</small><p>{thread.reply}</p></div>
        <div className="sd-bubble"><small>{thread.guest} · 19:45</small><p>ขอบคุณครับ ขอจองเวลานัดดูห้องไว้ก่อนนะครับ</p></div>
        {variant === 1 && <div className="sd-chat-system"><ShieldCheck size={17} /> พักเงินรอตรวจรับ · {baht(thread.amount)}</div>}
        <div role="log" aria-label="ข้อความที่ส่งในพรีวิว">{messages[index].map((message, i) => <div key={i} className="sd-bubble sd-own"><small>คุณ · ตอนนี้</small><p>{message}</p></div>)}</div>
      </div>
      <form className="sd-composer" onSubmit={event => {
        event.preventDefault();
        if (!draft.trim()) return;
        setMessages(current => current.map((items, i) => i === index ? [...items, draft.trim()] : items));
        setDraft('');
      }}>
        <label htmlFor="sd-draft" className="sd-invisible">พิมพ์ข้อความตัวอย่าง</label>
        <input id="sd-draft" value={draft} placeholder="พิมพ์ข้อความตัวอย่าง…" onChange={event => setDraft(event.target.value)} />
        <button type="submit" className="sd-button sd-primary" disabled={!draft.trim()}><Send size={16} /> ส่ง</button>
      </form>
    </div>
    {variant === 4 && <aside className="sd-deal-aside"><span className="sd-pill"><ShieldCheck size={16} /> พักเงินรอตรวจรับ</span><h3>รายละเอียดดีล</h3>{money}<p>ผู้ซื้อตรวจรับห้องก่อนยืนยันปล่อยเงิน</p></aside>}
  </div>;
}

const listings = [
  { name: 'The Line Phahonyothin Park', image: 'carousel-ladprao.webp', price: 6450000 },
  { name: 'Ashton Asoke', image: 'carousel-ari.webp', price: 8650000 },
];

function Ads({ variant }: { variant: number }) {
  const [listingIndex, setListing] = useState(0);
  const [selected, setSelected] = useState(1);
  const [review, setReview] = useState(false);
  const [step, setStep] = useState(1);
  const boost = BOOST_PACKAGES[selected];
  const listing = listings[listingIndex];
  const balance = 650 - boost.credits;
  const actions = ['เลือกประกาศ', 'เลือกรูปแบบ', 'ทบทวน'];
  const listingPicker = <label className="sd-field">ประกาศที่ต้องการโปรโมต<select value={listingIndex} onChange={event => { setListing(Number(event.target.value)); setReview(false); }}>{listings.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}</select></label>;
  const choices = <fieldset className="sd-boosts"><legend>รูปแบบการโปรโมต</legend>{BOOST_PACKAGES.map((item, index) => <label key={item.id} className={index === selected ? 'sd-active' : ''}>
    <input type="radio" name="sd-boost" checked={index === selected} onChange={() => { setSelected(index); setReview(false); }} />
    <span><strong>{index === 0 ? 'HOT Deal' : 'Spotlight'} · {item.days} วัน</strong><small>{item.desc}</small></span>
    <b>{number.format(item.credits)} <small>เครดิต</small></b>
  </label>)}</fieldset>;
  const creative = <div className="sd-creative"><img src={banners + listing.image} alt="" /><div><span className="sd-pill sd-gold"><Sparkles size={14} /> {selected === 0 ? 'HOT Deal' : 'Spotlight'}</span><h3>{listing.name}</h3><strong>{baht(listing.price)}</strong></div></div>;
  const stats = <div className="sd-card sd-stats"><div><span className="sd-pill"><BarChart3 size={15} /> ข้อมูลตัวอย่าง</span><h3>แคมเปญที่กำลังทำงาน</h3><p>Ashton Asoke · Spotlight 7 วัน</p></div><div className="sd-stat"><strong>5,750</strong><small>การมองเห็น</small></div><div className="sd-stat"><strong>412</strong><small>คลิก</small></div><div className="sd-bars" aria-hidden="true">{[25, 43, 37, 51, 69, 60, 86, 98].map((height, index) => <i key={index} style={{ height: height + '%' }} />)}</div></div>;
  const summary = <div className="sd-card sd-ad-summary">
    <h3>{review ? 'ทบทวนแคมเปญ' : 'สรุปเครดิต'}</h3>
    {review && <p>{listing.name} · {boost.days} วัน</p>}
    <dl><div><dt>เครดิตปัจจุบัน</dt><dd>650</dd></div><div><dt>เครดิตที่ใช้</dt><dd>{number.format(boost.credits)}</dd></div><div><dt>{balance < 0 ? 'เครดิตที่ขาด' : 'คงเหลือหลังโปรโมต'}</dt><dd>{number.format(Math.abs(balance))}</dd></div></dl>
    {balance < 0 ? <p role="status" className="sd-credit-error">เครดิตไม่พอสำหรับแคมเปญนี้</p> : <button className="sd-button sd-primary" onClick={() => { setReview(!review); if (variant === 1) setStep(review ? 2 : 3); }}>{review ? 'แก้ไขแคมเปญ' : 'ทบทวนแคมเปญ'} <ArrowRight size={16} /></button>}
    {review && <p role="status">สรุปสำหรับพรีวิว · เครดิตยังอยู่ครบ</p>}
  </div>;
  return <>
    <header className="sd-section-heading"><div><span className="sd-pill"><Megaphone size={16} /> โฆษณาประกาศ</span><h2>{['สร้างแคมเปญใหม่', 'ดูหน้าตาประกาศก่อนโปรโมต', 'ภาพรวมโฆษณาของฉัน', 'เลือกการโปรโมตให้พอดีกับงบ'][variant - 1]}</h2></div><div className="sd-credit"><Coins size={21} /><div><small>เครดิตคงเหลือ</small><strong>650 เครดิต</strong></div></div></header>
    {variant === 3 && stats}
    {variant === 1 && <ol className="sd-steps">{actions.map((action, index) => <li key={action} aria-current={step === index + 1 ? 'step' : undefined}><span>{index + 1}</span>{action}</li>)}</ol>}
    <div className="sd-ad-layout">
      <div className="sd-card sd-ad-form">
        {variant === 1 ? <>
          {step === 1 ? <>{listingPicker}<button className="sd-button sd-primary" onClick={() => setStep(2)}>เลือกรูปแบบ <ArrowRight size={16} /></button></> : <>
            <p><strong>{listing.name}</strong> <button className="sd-text-button" onClick={() => { setStep(1); setReview(false); }}>เปลี่ยนประกาศ</button></p>
            {step === 2 ? choices : creative}
          </>}
        </> : <>{listingPicker}{choices}</>}
      </div>
      <div className="sd-ad-side">{variant === 2 && creative}{(variant !== 1 || step !== 1) && summary}{variant === 1 && step === 1 && creative}</div>
    </div>
  </>;
}

function Profile({ variant }: { variant: number }) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profileExample);
  const [saved, setSaved] = useState(false);
  const identity = <div className="sd-identity">
    <span className="sd-avatar"><Building2 size={28} /></span>
    <div><span className="sd-pill sd-gold"><Crown size={15} /> Premium</span><h2>{displayName}</h2><p>@bluequarter · เอเจนซี่คอนโดในกรุงเทพฯ</p></div>
    <button className="sd-button" onClick={() => { setEditing(!editing); setSaved(false); }}>{editing ? 'ปิดฟอร์ม' : 'แก้ไขโปรไฟล์'}</button>
  </div>;
  const quota = <div className="sd-card sd-profile-quota"><span>ประกาศที่เปิดอยู่</span><strong>2 ห้อง</strong><small>โควตา Premium ไม่จำกัด</small></div>;
  const trusted = <div className="sd-card sd-profile-quota"><span>สถานะบัญชี</span><strong><BadgeCheck size={21} /> ยืนยันตัวตนแล้ว</strong><small>ยืนยันเบอร์โทรและตัวตนเรียบร้อย</small></div>;
  const listingsSection = <div className="sd-profile-listings"><h3>ประกาศของเอเจนซี่</h3><div>{listings.map(item => <article className="sd-listing" key={item.name}><img src={banners + item.image} alt="" /><div><strong>{item.name}</strong><span>{baht(item.price)}</span></div></article>)}</div></div>;
  const editor = editing && <form className="sd-card sd-profile-editor" onSubmit={event => { event.preventDefault(); const value = String(new FormData(event.currentTarget).get('displayName')).trim(); if (value) { setDisplayName(value); setEditing(false); setSaved(true); } }}>
    <label className="sd-field">ชื่อที่แสดง<input name="displayName" defaultValue={displayName} required maxLength={60} /></label>
    <button type="submit" className="sd-button sd-primary">บันทึกในพรีวิว</button>
  </form>;
  return <>
    {variant === 1 && <div className="sd-profile-cover"><img src={banners + 'sukhumvit.webp'} alt="" />{identity}</div>}
    {variant === 2 && <header className="sd-profile-dash"><span className="sd-pill"><UserRound size={15} /> ศูนย์จัดการบัญชี</span>{identity}</header>}
    {variant === 3 && <div className="sd-profile-ready"><div><span className="sd-pill"><ShieldCheck size={15} /> ยืนยันบัญชี</span><h2>ตรวจความพร้อมของบัญชี</h2><p>เช็กข้อมูลที่จำเป็นสำหรับการลงประกาศและรับเงิน</p></div>{identity}</div>}
    {variant === 4 && <div className="sd-profile-agency">{identity}<img src={banners + 'carousel-thonglor.webp'} alt="" /></div>}
    {editor}{saved && <p className="sd-review" role="status">อัปเดตชื่อที่แสดงในพรีวิวแล้ว</p>}
    {variant === 1 && <>{listingsSection}<div className="sd-profile-grid">{trusted}{quota}</div></>}
    {variant === 2 && <><div className="sd-profile-grid">{quota}{trusted}<a className="sd-card sd-profile-quota sd-profile-link" href={previewHref('packages', 1)}><span>สมาชิกปัจจุบัน</span><strong><Crown size={21} /> Premium</strong><small>ดูสิทธิ์แพ็กเกจ <ArrowRight size={15} /></small></a></div>{listingsSection}</>}
    {variant === 3 && <div className="sd-readiness">{[['เบอร์โทรศัพท์', 'ยืนยันแล้ว'], ['ยืนยันตัวตน', 'ผ่านการตรวจสอบ'], ['บัญชีรับเงิน', 'รอตรวจสอบในตัวอย่าง']].map(([label, state], index) => <div className="sd-card" key={label}><span className={index === 2 ? 'sd-gold sd-pill' : 'sd-pill'}>{index === 2 ? <Coins size={18} /> : <Check size={18} />}</span><div><strong>{label}</strong><p>{state}</p></div></div>)}</div>}
    {variant === 4 && <div className="sd-profile-grid sd-agency-bottom">{listingsSection}<aside className="sd-card"><span className="sd-pill sd-gold"><Crown size={15} /> สิทธิ์ Premium</span><h3>หน้าร้านรวมห้องของทีม</h3><p>ลูกค้าเห็นประกาศและสถานะยืนยันตัวตนของเอเจนซี่ในหน้าเดียว</p><a className="sd-button" href={previewHref('packages', 1)}>ดูสิทธิ์ Premium <ArrowRight size={16} /></a></aside></div>}
  </>;
}

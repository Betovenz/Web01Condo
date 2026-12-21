import { useT } from '../i18n/language';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AMENITY_OPTIONS,
  ZONE_OPTIONS,
  type CondoFormData,
  type CondoListing,
} from '../types/condo';
import { getListingFields, type ListingDraft, type ListingFields } from '../utils/listingDrafts';
import { SellerDialog } from './SellerDialog';

interface PostCondoModalProps {
  initialData?: CondoListing | null;
  draft?: ListingDraft;
  quotaText: string;
  canPublish: boolean;
  imageLimit: number;
  onClose: () => void;
  onSaveDraft: (fields: ListingFields) => Promise<void>;
  onSubmit: (data: CondoFormData) => Promise<void>;
}

const fieldClass = 'listing-copy mt-1 min-h-11 w-full min-w-0 rounded-lg border border-slate-400 px-3 py-2 focus-visible:outline-2 focus-visible:outline-brand-800';
const secondaryButton = 'min-h-11 rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50 disabled:opacity-50';

export function PostCondoModal({ initialData, draft, quotaText, canPublish, imageLimit, onClose, onSaveDraft, onSubmit }: PostCondoModalProps) {
  const t = useT();
  const [fields, setFields] = useState(() => draft?.fields ?? getListingFields(initialData));
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState(draft ? 'กู้คืนแบบร่างแล้ว' : '');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<keyof ListingFields | 'imageUrl' | null>(null);
  const [draftFailed, setDraftFailed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const operation = useRef(false);

  useLayoutEffect(() => {
    if (invalid) formRef.current?.querySelector<HTMLElement>(`[name="${invalid}"]`)?.focus();
  }, [invalid]);

  const update = <K extends keyof ListingFields,>(key: K, value: ListingFields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setStatus('');
    if (invalid === key) { setInvalid(null); setError(''); }
  };

  const save = async (closeAfter = false) => {
    if (operation.current) return;
    if (closeAfter && !dirty) { onClose(); return; }
    operation.current = true;
    setBusy(true);
    setError('');
    setInvalid(null);
    setDraftFailed(false);
    try {
      await onSaveDraft(fields);
      setDirty(false);
      setStatus('บันทึกแบบร่างไว้ในเบราว์เซอร์แล้ว');
      if (closeAfter) onClose();
    } catch {
      setDraftFailed(true);
      setInvalid(null);
      setError('บันทึกแบบร่างไม่ได้ ลองลดจำนวนรูปหรือลองบันทึกอีกครั้ง');
    } finally { operation.current = false; setBusy(false); }
  };

  const addFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []).slice(0, Math.max(0, imageLimit - fields.images.length));
    event.target.value = '';
    if (!selected.length || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError('');
    setInvalid(null);
    try {
      const images = await Promise.all(selected.map(compressImageFile));
      update('images', [...fields.images, ...images]);
    } catch { setError('อ่านไฟล์รูปไม่ได้ กรุณาเลือกไฟล์รูปภาพใหม่'); }
    finally { operation.current = false; setBusy(false); }
  };

  const addUrl = () => {
    if (fields.images.length >= imageLimit) return;
    try {
      const url = new URL(imageUrl.trim());
      if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Invalid image URL');
      update('images', [...fields.images, url.href]);
      setImageUrl('');
      setError('');
    } catch {
      if (invalid === 'imageUrl') formRef.current?.querySelector<HTMLInputElement>('[name="imageUrl"]')?.focus();
      setInvalid('imageUrl');
      setError('กรอกลิงก์รูปภาพที่ขึ้นต้นด้วย https:// หรือ http://');
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canPublish || operation.current) return;
    setError('');
    setInvalid(null);
    setDraftFailed(false);
    const missing: [keyof ListingFields, string] | undefined = ([
      [!fields.title.trim(), 'title', 'กรอกหัวข้อประกาศ'],
      [!fields.projectName.trim(), 'projectName', 'กรอกชื่อโครงการ'],
      [!Number.isFinite(Number(fields.price)) || Number(fields.price) <= 0, 'price', 'กรอกราคาที่มากกว่า 0 บาท'],
      [!Number.isFinite(Number(fields.areaSqm)) || Number(fields.areaSqm) <= 0, 'areaSqm', 'กรอกพื้นที่ใช้สอยที่มากกว่า 0 ตร.ม.'],
      [!fields.contactName.trim(), 'contactName', 'กรอกชื่อผู้ติดต่อ'],
      [fields.contactPhone.replace(/[^0-9]/g, '').length < 8, 'contactPhone', 'กรอกเบอร์โทรศัพท์ที่ติดต่อได้'],
    ] as const).filter(([failed]) => failed).map(([, key, message]): [keyof ListingFields, string] => [key, message])[0];
    if (missing) {
      const [key, message] = missing;
      if (invalid === key) formRef.current?.querySelector<HTMLElement>(`[name="${key}"]`)?.focus();
      setInvalid(key);
      setError(message);
      return;
    }
    operation.current = true;
    setBusy(true);
    try {
      await onSubmit({
        title: fields.title.trim(), projectName: fields.projectName.trim(), type: fields.type, price: Number(fields.price),
        areaSqm: Number(fields.areaSqm), bedrooms: Number(fields.bedrooms) || 0, bathrooms: Number(fields.bathrooms) || 1, floor: Number(fields.floor) || 1,
        zone: fields.zone, nearStation: fields.nearStation.trim() || '-', address: fields.address.trim(), description: fields.description.trim(),
        amenities: fields.amenities, images: fields.images,
        contact: { name: fields.contactName.trim(), phone: fields.contactPhone.trim(), lineId: fields.contactLine.trim() },
      });
    } catch (err) { setError(err instanceof Error ? err.message : 'ลงประกาศไม่สำเร็จ กรุณาลองอีกครั้ง'); }
    finally { operation.current = false; setBusy(false); }
  };

  const input = (key: 'title' | 'projectName' | 'price' | 'areaSqm' | 'bathrooms' | 'floor' | 'nearStation' | 'address' | 'contactName' | 'contactPhone' | 'contactLine', label: string, type = 'text', required = false) => (
    <label className="block min-w-0 text-sm font-semibold">
      {t(label)}{required && <span className="ml-1 text-rose-800" aria-hidden="true">*</span>}
      <input name={key} type={type} value={fields[key]} onChange={(event) => update(key, event.target.value)} min={type === 'number' ? '1' : undefined}
        step={key === 'areaSqm' ? '0.1' : undefined} required={required} aria-invalid={invalid === key} aria-describedby={invalid === key ? 'listing-form-error' : undefined}
        className={fieldClass} />
    </label>
  );

  return (
    <SellerDialog title={initialData ? t("แก้ไขประกาศคอนโด") : t("ลงประกาศคอนโด")} subtitle={quotaText} wide busy={busy} onClose={() => void save(true)}>
      <form ref={formRef} id="seller-listing-form" noValidate onSubmit={submit} className="min-h-0 overflow-y-auto px-4 py-4 sm:px-6">
        {!canPublish && <p className="listing-secondary mb-4 rounded-xl bg-amber-50 p-3 text-amber-900">{t("โควตาเต็ม เก็บแบบร่างไว้ก่อนได้ ปิดประกาศเดิมหรือเปลี่ยนแพ็กเกจก่อนเปิดประกาศใหม่")}</p>}
        <fieldset disabled={busy} className="min-w-0 space-y-5">
          <section aria-labelledby="listing-room-section" className="space-y-3">
            <h3 id="listing-room-section" className="listing-copy font-bold">{t("ข้อมูลห้อง")}</h3>
            <div role="group" aria-label={t("ประเภทประกาศ")} className="grid grid-cols-2 gap-2">
              {(['sale', 'rent'] as const).map((type) => <button key={type} type="button" aria-pressed={fields.type === type} onClick={() => update('type', type)} className={`${secondaryButton} ${fields.type === type ? 'bg-brand-50 ring-1 ring-brand-700' : ''}`}>{type === 'sale' ? t("ขาย") : t("ให้เช่า")}</button>)}
            </div>
            {input('title', 'หัวข้อประกาศ', 'text', true)}
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              {input('projectName', 'ชื่อโครงการ', 'text', true)}
              {input('price', fields.type === 'sale' ? 'ราคาขาย (บาท)' : 'ค่าเช่า (บาท/เดือน)', 'number', true)}
            </div>
            <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
              {input('areaSqm', 'พื้นที่ (ตร.ม.)', 'number', true)}
              <label className="block min-w-0 text-sm font-semibold">{t("ห้องนอน")}<select className={fieldClass} value={fields.bedrooms} onChange={(event) => update('bedrooms', event.target.value)}>
                <option value="0">{t("สตูดิโอ")}</option>{[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number}{t(" ห้อง")}</option>)}
                {!['0', '1', '2', '3', '4', '5'].includes(fields.bedrooms) && <option value={fields.bedrooms}>{fields.bedrooms}{t(" ห้อง")}</option>}
              </select></label>
              {input('bathrooms', 'ห้องน้ำ', 'number')}{input('floor', 'ชั้น', 'number')}
            </div>
            <label className="block min-w-0 text-sm font-semibold">{t("ทำเล")}<select className={fieldClass} value={fields.zone} onChange={(event) => update('zone', event.target.value)}>
              {!ZONE_OPTIONS.some((zone) => zone === fields.zone) && <option value={fields.zone}>{fields.zone}</option>}
              {ZONE_OPTIONS.map((zone) => <option key={zone} value={zone}>{t(zone)}</option>)}
            </select></label>
            {input('nearStation', 'สถานีใกล้เคียง')}{input('address', 'ที่อยู่โครงการ')}
            <label className="block text-sm font-semibold">{t("รายละเอียดห้อง")}<textarea rows={3} className={fieldClass} value={fields.description} onChange={(event) => update('description', event.target.value)} /></label>
            <div role="group" aria-label={t("สิ่งอำนวยความสะดวก")} className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((item) => <button key={item} type="button" aria-pressed={fields.amenities.includes(item)} className={`${secondaryButton} ${fields.amenities.includes(item) ? 'bg-brand-50 ring-1 ring-brand-700' : ''}`} onClick={() => update('amenities', fields.amenities.includes(item) ? fields.amenities.filter((amenity) => amenity !== item) : [...fields.amenities, item])}>{t(item)}</button>)}
            </div>
          </section>
          <section aria-labelledby="listing-photo-section" className="space-y-3 border-t border-slate-200 pt-4">
            <h3 id="listing-photo-section" className="listing-copy font-bold">{t("รูปห้อง (")}{fields.images.length} / {imageLimit})</h3>
            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-dashed border-brand-800 px-3 py-2 text-sm font-semibold text-brand-900 focus-within:outline-2 focus-within:outline-brand-800">
              <ImagePlus size={18} aria-hidden="true" />{t(" เลือกรูปจากเครื่อง")}
              <input type="file" accept="image/*" multiple className="sr-only" disabled={fields.images.length >= imageLimit} onChange={addFiles} />
            </label>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 basis-44 text-sm font-semibold">{t("หรือเพิ่มลิงก์รูป")}<input name="imageUrl" aria-invalid={invalid === 'imageUrl'} aria-describedby={invalid === 'imageUrl' ? 'listing-form-error' : undefined} className={fieldClass} value={imageUrl} onChange={(event) => { setImageUrl(event.target.value); if (invalid === 'imageUrl') { setInvalid(null); setError(''); } }} placeholder="https://…" /></label>
              <button type="button" disabled={fields.images.length >= imageLimit} onClick={addUrl} className={secondaryButton}>{t("เพิ่มรูป")}</button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {fields.images.map((src, index) => <div key={`${index}-${src.slice(0, 30)}`} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
                <img src={src} alt={t("รูปห้องที่ {v0}", { v0: index + 1 })} className="h-full w-full object-cover" />
                <button type="button" aria-label={t("นำรูปที่ {v0} ออก", { v0: index + 1 })} onClick={() => update('images', fields.images.filter((_, i) => i !== index))} className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-white text-rose-800 shadow"><Trash2 aria-hidden="true" size={15} /></button>
              </div>)}
            </div>
          </section>
          <section aria-labelledby="listing-contact-section" className="space-y-3 border-t border-slate-200 pt-4">
            <h3 id="listing-contact-section" className="listing-copy font-bold">{t("ข้อมูลติดต่อ")}</h3>
            {input('contactName', 'ชื่อผู้ติดต่อ', 'text', true)}
            {input('contactPhone', 'เบอร์โทรศัพท์', 'tel', true)}
            {input('contactLine', 'LINE ID (ถ้ามี)')}
          </section>
        </fieldset>
      </form>
      <footer className="shrink-0 space-y-2 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        <p id="listing-form-error" role="alert" className={error ? 'listing-secondary text-rose-800' : 'sr-only'}>{error && t(error)}</p>
        <p role="status" className={status ? 'listing-secondary text-brand-900' : 'sr-only'}>{status && t(status)}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} onClick={() => void save()} className={secondaryButton}>{t("บันทึกแบบร่าง")}</button>
          <button type="submit" form="seller-listing-form" disabled={busy || !canPublish} className="min-h-11 rounded-xl bg-brand-800 px-3 py-2 text-sm font-bold text-white hover:bg-brand-900 disabled:bg-slate-300 disabled:text-slate-600">{busy ? t("กำลังบันทึก…") : initialData ? t("บันทึกประกาศ") : t("เผยแพร่ประกาศ")}</button>
        </div>
        {draftFailed && <button type="button" onClick={onClose} className="min-h-10 text-sm font-semibold text-rose-800 underline">{t("ออกโดยไม่บันทึก")}</button>}
      </footer>
    </SellerDialog>
  );
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ได้'));
    reader.readAsDataURL(file);
  });
}

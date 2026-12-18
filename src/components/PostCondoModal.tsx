import { ImagePlus, Link2, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AMENITY_OPTIONS,
  ZONE_OPTIONS,
  type CondoFormData,
  type CondoListing,
  type ListingType,
} from '../types/condo';

interface PostCondoModalProps {
  initialData?: CondoListing | null;
  onClose: () => void;
  onSubmit: (data: CondoFormData) => Promise<void>;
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

export function PostCondoModal({ initialData, onClose, onSubmit }: PostCondoModalProps) {
  const [type, setType] = useState<ListingType>(initialData?.type || 'sale');
  const [title, setTitle] = useState(initialData?.title || '');
  const [projectName, setProjectName] = useState(initialData?.projectName || '');
  const [price, setPrice] = useState(initialData ? String(initialData.price) : '');
  const [areaSqm, setAreaSqm] = useState(initialData ? String(initialData.areaSqm) : '30');
  const [bedrooms, setBedrooms] = useState(initialData ? String(initialData.bedrooms) : '1');
  const [bathrooms, setBathrooms] = useState(initialData ? String(initialData.bathrooms) : '1');
  const [floor, setFloor] = useState(initialData ? String(initialData.floor) : '10');
  const [zone, setZone] = useState(initialData?.zone || ZONE_OPTIONS[0]);
  const [nearStation, setNearStation] = useState(initialData?.nearStation || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities || []);
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [contactName, setContactName] = useState(initialData?.contact.name || '');
  const [contactPhone, setContactPhone] = useState(initialData?.contact.phone || '');
  const [contactLine, setContactLine] = useState(initialData?.contact.lineId || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const compressed = await Promise.all(
        Array.from(files).slice(0, 6 - images.length).map(compressImageFile)
      );
      setImages((prev) => [...prev, ...compressed].slice(0, 6));
    } catch {
      setError('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    }
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('กรุณาใส่ลิงก์รูปภาพที่ขึ้นต้นด้วย http:// หรือ https://');
      return;
    }
    setError('');
    setImages((prev) => [...prev, trimmed].slice(0, 6));
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !projectName.trim() || !price || Number(price) <= 0) {
      setError('กรุณากรอกหัวข้อประกาศ ชื่อโครงการ และราคาให้ถูกต้อง');
      return;
    }
    if (!contactName.trim() || !contactPhone.trim()) {
      setError('กรุณากรอกชื่อผู้ติดต่อและเบอร์โทรศัพท์');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        type,
        title: title.trim(),
        projectName: projectName.trim(),
        price: Number(price),
        areaSqm: Number(areaSqm) || 28,
        bedrooms: Number(bedrooms) || 0,
        bathrooms: Number(bathrooms) || 1,
        floor: Number(floor) || 1,
        zone,
        nearStation: nearStation.trim() || '-',
        address: address.trim(),
        description: description.trim(),
        amenities,
        images,
        contact: {
          name: contactName.trim(),
          phone: contactPhone.trim(),
          lineId: contactLine.trim(),
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกประกาศได้');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialData ? 'แก้ไขประกาศคอนโด' : 'ลงประกาศขาย / ปล่อยเช่าคอนโด'}
            </h2>
            <p className="text-xs text-slate-500">
              กรอกข้อมูลห้องและช่องทางติดต่อเพื่อให้ผู้สนใจติดต่อได้โดยตรง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Type Segmented Toggle */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              ประเภทประกาศ <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('sale')}
                className={`rounded-xl border-2 py-3 text-sm font-bold transition cursor-pointer ${
                  type === 'sale'
                    ? 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                ประกาศขาย (Sale)
              </button>
              <button
                type="button"
                onClick={() => setType('rent')}
                className={`rounded-xl border-2 py-3 text-sm font-bold transition cursor-pointer ${
                  type === 'rent'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                ปล่อยเช่า (Rent)
              </button>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                หัวข้อประกาศ <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น ขายคอนโด Ideo Q Chula ห้องมุม วิวสวย ใกล้ MRT สามย่าน"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ชื่อโครงการคอนโด <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="เช่น Ashton Asoke, Life Ladprao"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {type === 'sale' ? 'ราคาขาย (บาท)' : 'ค่าเช่า (บาท / เดือน)'}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={type === 'sale' ? 'เช่น 4500000' : 'เช่น 18000'}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ทำเล / ย่าน
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              >
                {ZONE_OPTIONS.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                สถานี BTS / MRT ใกล้เคียง
              </label>
              <input
                type="text"
                value={nearStation}
                onChange={(e) => setNearStation(e.target.value)}
                placeholder="เช่น BTS อโศก / MRT พระราม 9"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Room Specs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ขนาด (ตร.ม.)
              </label>
              <input
                type="number"
                step="0.1"
                min={10}
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">ห้องนอน</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                <option value="0">สตูดิโอ</option>
                <option value="1">1 ห้องนอน</option>
                <option value="2">2 ห้องนอน</option>
                <option value="3">3 ห้องนอน</option>
                <option value="4">4+ ห้องนอน</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">ห้องน้ำ</label>
              <input
                type="number"
                min={1}
                max={10}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">ชั้น</label>
              <input
                type="number"
                min={1}
                max={100}
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Address & Description */}
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ที่ตั้งโครงการ (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="เช่น ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                รายละเอียดห้อง / เงื่อนไขเพิ่มเติม
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="อธิบายจุดเด่นของห้อง เฟอร์นิเจอร์ เครื่องใช้ไฟฟ้า เงื่อนไขสัญญาเช่า หรือค่าโอน..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              สิ่งอำนวยความสะดวก
            </label>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((item) => {
                const selected = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      selected
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Images */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                รูปภาพห้อง / โครงการ (สูงสุด 6 รูป)
              </label>
              <span className="text-xs text-slate-400">{images.length} / 6 รูป</span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal-200 bg-teal-50/40 px-4 py-3 text-xs font-semibold text-teal-700 transition hover:bg-teal-50">
                <Upload className="h-4 w-4" />
                <span>อัปโหลดรูปจากเครื่อง</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  disabled={images.length >= 6}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 gap-2">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="หรือวางลิงก์รูปภาพ URL..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  disabled={images.length >= 6}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  เพิ่ม
                </button>
              </div>
            </div>

            {images.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {images.map((img, idx) => (
                  <div
                    key={`${img.slice(0, 24)}-${idx}`}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white opacity-90 shadow hover:bg-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                <ImagePlus className="h-4 w-4" />
                <span>หากไม่อัปโหลด ระบบจะใส่รูปตัวอย่างมาตรฐานให้โดยอัตโนมัติ</span>
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-3 text-sm font-bold text-slate-800">ข้อมูลติดต่อผู้ลงประกาศ</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ชื่อผู้ติดต่อ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="เช่น คุณสมชาย"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="เช่น 081-234-5678"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Line ID (ไม่บังคับ)
                </label>
                <input
                  type="text"
                  value={contactLine}
                  onChange={(e) => setContactLine(e.target.value)}
                  placeholder="เช่น somchai.condo"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{initialData ? 'บันทึกการแก้ไข' : 'เผยแพร่ประกาศ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

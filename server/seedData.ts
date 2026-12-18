import type { CondoListing } from '../src/types/condo.js';

export const SEED_LISTINGS: CondoListing[] = [
  {
    id: 'condo-101',
    title: 'ขายคอนโด Ashton Asoke ห้องมุม วิวเมืองโล่ง ใกล้ BTS อโศก 20 เมตร',
    projectName: 'Ashton Asoke (แอชตัน อโศก)',
    type: 'sale',
    status: 'active',
    price: 8900000,
    areaSqm: 34.5,
    bedrooms: 1,
    bathrooms: 1,
    floor: 28,
    zone: 'สุขุมวิท / อโศก / พร้อมพงษ์',
    nearStation: 'BTS อโศก / MRT สุขุมวิท',
    address: 'ซอยสุขุมวิท 21 (อโศกมนตรี) แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ',
    description:
      'ห้องสวยสภาพใหม่มาก เจ้าของดูแลอย่างดี แต่งครบพร้อมเครื่องใช้ไฟฟ้า Built-in หรู กระจกบานใหญ่รับแสงธรรมชาติ วิวไม่บล็อก เดินถึง Terminal 21 และรถไฟฟ้า Interchange เพียง 1 นาที เหมาะทั้งอยู่เองและลงทุนปล่อยเช่า',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'Co-working Space',
      'เฟอร์นิเจอร์ครบ',
      'ซาวน่า / สตีม',
    ],
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณนภัสสร (เจ้าของขายเอง)',
      phone: '081-456-7890',
      lineId: 'napat.condo',
    },
    createdAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'condo-102',
    title: 'ให้เช่า Rhythm Ekkamai Estate 1 ห้องนอน แต่งมินิมอล พร้อมเข้าอยู่',
    projectName: 'Rhythm Ekkamai Estate',
    type: 'rent',
    status: 'active',
    price: 26000,
    areaSqm: 35,
    bedrooms: 1,
    bathrooms: 1,
    floor: 18,
    zone: 'ทองหล่อ / เอกมัย',
    nearStation: 'BTS เอกมัย',
    address: 'ถนนสุขุมวิท 63 (เอกมัย) แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ',
    description:
      'ปล่อยเช่าคอนโดหรูใจกลางเอกมัย ตกแต่งสไตล์ญี่ปุ่นมินิมอล พร้อม Smart TV 55 นิ้ว เครื่องซักผ้าฝาหน้า ตู้เย็น ไมโครเวฟ และเตียงคิงไซส์ สัญญาขั้นต่ำ 1 ปี มัดจำ 2 เดือน ล่วงหน้า 1 เดือน',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'เครื่องซักผ้า',
      'เฟอร์นิเจอร์ครบ',
      'เครื่องใช้ไฟฟ้าครบ',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณกิตติพงศ์',
      phone: '089-234-5678',
      lineId: 'kitti_estate',
    },
    createdAt: '2026-12-11T14:30:00.000Z',
    updatedAt: '2026-12-11T14:30:00.000Z',
  },
  {
    id: 'condo-103',
    title: 'ให้เช่า Life Asoke - Rama 9 ห้องสตูดิโอ วิวสระว่ายน้ำ เดินไป MRT 3 นาที',
    projectName: 'Life Asoke - Rama 9',
    type: 'rent',
    status: 'active',
    price: 15500,
    areaSqm: 28,
    bedrooms: 0,
    bathrooms: 1,
    floor: 15,
    zone: 'พระราม 9 / รัชดา',
    nearStation: 'MRT พระราม 9',
    address: 'ถนนอโศก-ดินแดง แขวงมักกะสัน เขตราชเทวี กรุงเทพฯ',
    description:
      'ห้องสตูดิโอแบ่งสัดส่วนลงตัว ใกล้ Central Rama 9, Fortune Town และ Airport Rail Link มักกะสัน ส่วนกลาง Rooftop ใหญ่ที่สุดในย่าน พร้อมฟิตเนส 2 ชั้นและสระว่ายน้ำระบบเกลือ',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'Co-working Space',
      'เฟอร์นิเจอร์ครบ',
      'เครื่องใช้ไฟฟ้าครบ',
    ],
    images: [
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณแพรวา',
      phone: '092-888-1122',
      lineId: 'praewa.home',
    },
    createdAt: '2026-12-12T10:15:00.000Z',
    updatedAt: '2026-12-12T10:15:00.000Z',
  },
  {
    id: 'condo-104',
    title: 'ขายคอนโด The Line Phahonyothin Park 2 ห้องนอน ใกล้ BTS ห้าแยกลาดพร้าว',
    projectName: 'The Line Phahonyothin Park',
    type: 'sale',
    status: 'active',
    price: 6450000,
    areaSqm: 58,
    bedrooms: 2,
    bathrooms: 2,
    floor: 22,
    zone: 'ลาดพร้าว / จตุจักร',
    nearStation: 'BTS ห้าแยกลาดพร้าว / MRT พหลโยธิน',
    address: 'ถนนพหลโยธิน แขวงจอมพล เขตจตุจักร กรุงเทพฯ',
    description:
      'ห้อง 2 ห้องนอน 2 ห้องน้ำ พื้นที่กว้างขวางเหมาะสำหรับครอบครัวหรือคนทำงาน WFH มีสวนส่วนกลางขนาดใหญ่กว่า 8 ไร่ ตรงข้าม Lotus และใกล้ Central Ladprao, Union Mall',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'Co-working Space',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณธนกร',
      phone: '085-999-4433',
      lineId: 'tanakorn_prop',
    },
    createdAt: '2026-12-13T08:45:00.000Z',
    updatedAt: '2026-12-13T08:45:00.000Z',
  },
  {
    id: 'condo-105',
    title: 'ให้เช่า Ideo Mobi Sathorn เลี้ยงสัตว์ได้ (Pet-Friendly โซนพิเศษ) ใกล้ BTS กรุงธนบุรี',
    projectName: 'Ideo Mobi Sathorn',
    type: 'rent',
    status: 'active',
    price: 18000,
    areaSqm: 31,
    bedrooms: 1,
    bathrooms: 1,
    floor: 12,
    zone: 'สาทร / สีลม',
    nearStation: 'BTS กรุงธนบุรี',
    address: 'ถนนกรุงธนบุรี แขวงคลองต้นไทร เขตคลองสาน กรุงเทพฯ',
    description:
      'ห้องสวยพร้อมอยู่ เดินทางข้ามสะพานตากสินเข้าสาทรเพียง 1 สถานี ใกล้ ICONSIAM ห้องสะอาด ระเบียงกว้าง พร้อมชุดครัวและเครื่องซักผ้า',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'เครื่องซักผ้า',
      'เฟอร์นิเจอร์ครบ',
      'เลี้ยงสัตว์ได้',
    ],
    images: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณมินตรา',
      phone: '086-777-3210',
      lineId: 'mintra_living',
    },
    createdAt: '2026-12-13T16:20:00.000Z',
    updatedAt: '2026-12-13T16:20:00.000Z',
  },
  {
    id: 'condo-106',
    title: 'ขายคอนโด Noble Around Ari ชั้นสูง วิวเมืองอารีย์ ใกล้ BTS อารีย์ 90 เมตร',
    projectName: 'Noble Around Ari',
    type: 'sale',
    status: 'active',
    price: 5790000,
    areaSqm: 26.8,
    bedrooms: 1,
    bathrooms: 1,
    floor: 31,
    zone: 'อารีย์ / พหลโยธิน',
    nearStation: 'BTS อารีย์',
    address: 'ถนนพหลโยธิน แขวงพญาไท เขตพญาไท กรุงเทพฯ',
    description:
      'คอนโดทำเลทองย่านอารีย์ รายล้อมด้วยคาเฟ่และร้านอาหารชื่อดัง เดินทางเข้าสยามเพียง 10 นาที ส่วนกลาง Sky Lounge และสระว่ายน้ำชั้นบนสุดวิวพาโนรามา',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'Co-working Space',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณศิริชัย',
      phone: '094-555-6789',
      lineId: 'sirichai.ari',
    },
    createdAt: '2026-12-14T07:00:00.000Z',
    updatedAt: '2026-12-14T07:00:00.000Z',
  },
  {
    id: 'condo-107',
    title: 'ให้เช่า The Esse at Singha Complex 1 ห้องนอน ครัวปิด ใกล้ MRT เพชรบุรี 0 ม.',
    projectName: 'The Esse at Singha Complex',
    type: 'rent',
    status: 'active',
    price: 35000,
    areaSqm: 47.5,
    bedrooms: 1,
    bathrooms: 1,
    floor: 24,
    zone: 'สุขุมวิท / อโศก / พร้อมพงษ์',
    nearStation: 'MRT เพชรบุรี / ARL มักกะสัน',
    address: 'ถนนอโศกมนตรี แขวงบางกะปิ เขตห้วยขวาง กรุงเทพฯ',
    description:
      'คอนโด Luxury ติด MRT เพชรบุรีและ Singha Complex มีจุดชาร์จ EV Charger ครัวปิดทำอาหารได้จริง พร้อมเครื่องซักผ้าและอ่างอาบน้ำ',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'EV Charger',
      'ครัวปิด',
      'เฟอร์นิเจอร์ครบ',
    ],
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณภัทรพล (เจ้าของปล่อยเอง)',
      phone: '089-222-4567',
      lineId: 'pat.esse',
    },
    createdAt: '2026-12-14T10:30:00.000Z',
    updatedAt: '2026-12-14T10:30:00.000Z',
  },
  {
    id: 'condo-108',
    title: 'ขายคอนโด Park Origin Thonglor 2 ห้องนอน ห้องมุม วิวเมืองทองหล่อ พร้อม EV Charger',
    projectName: 'Park Origin Thonglor',
    type: 'sale',
    status: 'active',
    price: 11900000,
    areaSqm: 54,
    bedrooms: 2,
    bathrooms: 2,
    floor: 33,
    zone: 'ทองหล่อ / เอกมัย',
    nearStation: 'BTS ทองหล่อ',
    address: 'ซอยทองหล่อ 10 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ',
    description:
      'โครงการหรูใจกลางทองหล่อ ส่วนกลางระดับโรงแรม 5 ดาว สระว่ายน้ำ Sky Pool, Onsen, Co-working Space และที่จอดรถ EV Charger',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'EV Charger',
      'Co-working Space',
      'ซาวน่า / สตีม',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'Thonglor Luxury Agent',
      phone: '082-333-9876',
      lineId: 'tl.luxury',
    },
    createdAt: '2026-12-15T08:15:00.000Z',
    updatedAt: '2026-12-15T08:15:00.000Z',
  },
  {
    id: 'condo-109',
    title: 'ให้เช่า Whizdom Inspire Sukhumvit 1 ห้องนอน ครัวปิด ใกล้ BTS ปุณณวิถี 150 ม.',
    projectName: 'Whizdom Inspire Sukhumvit',
    type: 'rent',
    status: 'active',
    price: 14500,
    areaSqm: 31,
    bedrooms: 1,
    bathrooms: 1,
    floor: 12,
    zone: 'อ่อนนุช / พระโขนง',
    nearStation: 'BTS อ่อนนุช / ปุณณวิถี',
    address: 'ถนนสุขุมวิท 101/1 แขวงบางจาก เขตพระโขนง กรุงเทพฯ',
    description:
      'ติด True Digital Park เดินถึง BTS ปุณณวิถีทางสกายวอล์ก ห้องใหม่แต่งสวย ครัวปิดแยกสัดส่วน เครื่องใช้ไฟฟ้าครบ พร้อมเข้าอยู่ทันที',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ใกล้ BTS/MRT',
      'ครัวปิด',
      'เครื่องซักผ้า',
      'เฟอร์นิเจอร์ครบ',
      'Co-working Space',
    ],
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448075-bb485b067938?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณอรุณี (เจ้าของปล่อยเอง)',
      phone: '087-111-2345',
      lineId: 'arunee.home',
    },
    createdAt: '2026-12-15T14:20:00.000Z',
    updatedAt: '2026-12-15T14:20:00.000Z',
  },
  {
    id: 'condo-110',
    title: 'ขายคอนโด Magnolias Ratchadamri Boulevard 2 ห้องนอน วิวราชกรีฑาสโมสร ใกล้ BTS ชิดลม',
    projectName: 'Magnolias Ratchadamri Boulevard',
    type: 'sale',
    status: 'active',
    price: 16500000,
    areaSqm: 78,
    bedrooms: 2,
    bathrooms: 2,
    floor: 29,
    zone: 'ปทุมวัน / สยาม / ชิดลม',
    nearStation: 'BTS ชิดลม / สยาม',
    address: 'ถนนราชดำริ แขวงลุมพินี เขตปทุมวัน กรุงเทพฯ',
    description:
      'Rare Unit ใจกลางราชดำริ ใกล้ Central World และสยามพารากอน วิวโล่งไม่บล็อก เหมาะอยู่อาศัยระดับพรีเมียมหรือถือลงทุนระยะยาว',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'รปภ. 24 ชม.',
      'ใกล้ BTS/MRT',
      'ซาวน่า / สตีม',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'Siam Prime Property',
      phone: '091-888-7766',
      lineId: 'siamprime',
    },
    createdAt: '2026-12-16T06:00:00.000Z',
    updatedAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'condo-111',
    title: 'ให้เช่า Chapter Charoennakhon วิวแม่น้ำเจ้าพระยา เลี้ยงสัตว์ได้ ใกล้ ICONSIAM',
    projectName: 'Chapter Charoennakhon - Riverside',
    type: 'rent',
    status: 'active',
    price: 19500,
    areaSqm: 34,
    bedrooms: 1,
    bathrooms: 1,
    floor: 21,
    zone: 'ธนบุรี / ริมแม่น้ำเจ้าพระยา',
    nearStation: 'BTS กรุงธนบุรี',
    address: 'ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพฯ',
    description:
      'คอนโดริมแม่น้ำบรรยากาศรีสอร์ท อนุญาตให้เลี้ยงสัตว์ขนาดเล็ก มี Shuttle Boat รับส่งท่าเรือสาทร-ICONSIAM ห้องแต่งครบพร้อมอยู่',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'เลี้ยงสัตว์ได้',
      'Co-working Space',
      'เฟอร์นิเจอร์ครบ',
    ],
    images: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณปวีณา (เจ้าของปล่อยเอง)',
      phone: '085-444-1212',
      lineId: 'paveena.river',
    },
    createdAt: '2026-12-16T09:10:00.000Z',
    updatedAt: '2026-12-16T09:10:00.000Z',
  },
  {
    id: 'condo-112',
    title: 'ขายคอนโด Life Sathorn Sierra 1 ห้องนอน ครัวปิด เจ้าของขายเอง ราคาดีที่สุดในตึก',
    projectName: 'Life Sathorn Sierra',
    type: 'sale',
    status: 'active',
    price: 3490000,
    areaSqm: 32,
    bedrooms: 1,
    bathrooms: 1,
    floor: 19,
    zone: 'สาทร / สีลม',
    nearStation: 'BTS ตลาดพลู / ศาลาแดง',
    address: 'ถนนราชพฤกษ์ แขวงตลาดพลู เขตธนบุรี กรุงเทพฯ',
    description:
      'ห้อง 1 Bedroom ครัวปิด ระเบียงทิศเหนือไม่ร้อน เดิน 150 เมตรถึง BTS ตลาดพลู ส่วนกลางใหญ่กว่า 5 ไร่ เจ้าของขายเองพร้อมโอน',
    amenities: [
      'สระว่ายน้ำ',
      'ฟิตเนส',
      'ที่จอดรถ',
      'ใกล้ BTS/MRT',
      'ครัวปิด',
      'Co-working Space',
      'สวนลอยฟ้า',
    ],
    images: [
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1200&q=80',
    ],
    contact: {
      name: 'คุณกฤตภาส (เจ้าของขายเอง)',
      phone: '093-666-5432',
      lineId: 'krittapas.condo',
    },
    createdAt: '2026-12-16T11:45:00.000Z',
    updatedAt: '2026-12-16T11:45:00.000Z',
  },
  {
    "id": "condo-113",
    "title": "ขายคอนโด Ashton Asoke สตูดิโอ แต่งครบ ใกล้ BTS อโศก",
    "projectName": "Ashton Asoke",
    "type": "sale",
    "status": "active",
    "price": 2900000,
    "areaSqm": 26,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 8,
    "zone": "สุขุมวิท / อโศก / พร้อมพงษ์",
    "nearStation": "BTS อโศก",
    "address": "ย่านสุขุมวิท / อโศก / พร้อมพงษ์ กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS อโศก เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "เลี้ยงสัตว์ได้",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-01T09:00:00.000Z",
    "updatedAt": "2026-12-01T09:00:00.000Z"
  },
  {
    "id": "condo-114",
    "title": "ให้เช่า Tela Thonglor 1 ห้องนอน แต่งครบ ใกล้ BTS เอกมัย",
    "projectName": "Tela Thonglor",
    "type": "rent",
    "status": "active",
    "price": 16000,
    "areaSqm": 33,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 11,
    "zone": "ทองหล่อ / เอกมัย",
    "nearStation": "BTS เอกมัย",
    "address": "ย่านทองหล่อ / เอกมัย กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS เอกมัย เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-02T09:00:00.000Z",
    "updatedAt": "2026-12-02T09:00:00.000Z"
  },
  {
    "id": "condo-115",
    "title": "ขายคอนโด Rhythm Sathorn 1 ห้องนอน แต่งครบ ใกล้ MRT สีลม",
    "projectName": "Rhythm Sathorn",
    "type": "sale",
    "status": "active",
    "price": 4600000,
    "areaSqm": 34,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 14,
    "zone": "สาทร / สีลม",
    "nearStation": "MRT สีลม",
    "address": "ย่านสาทร / สีลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT สีลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-03T09:00:00.000Z",
    "updatedAt": "2026-12-03T09:00:00.000Z"
  },
  {
    "id": "condo-116",
    "title": "ให้เช่า Aspire Rama 9 2 ห้องนอน แต่งครบ ใกล้ MRT พระราม 9",
    "projectName": "Aspire Rama 9",
    "type": "rent",
    "status": "active",
    "price": 23000,
    "areaSqm": 57,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 17,
    "zone": "พระราม 9 / รัชดา",
    "nearStation": "MRT พระราม 9",
    "address": "ย่านพระราม 9 / รัชดา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พระราม 9 เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-04T09:00:00.000Z",
    "updatedAt": "2026-12-04T09:00:00.000Z"
  },
  {
    "id": "condo-117",
    "title": "ขายคอนโด Life Phaholyothin สตูดิโอ แต่งครบ ใกล้ BTS สนามเป้า",
    "projectName": "Life Phaholyothin",
    "type": "sale",
    "status": "active",
    "price": 6300000,
    "areaSqm": 30,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 20,
    "zone": "อารีย์ / พหลโยธิน",
    "nearStation": "BTS สนามเป้า",
    "address": "ย่านอารีย์ / พหลโยธิน กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS สนามเป้า เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-05T09:00:00.000Z",
    "updatedAt": "2026-12-05T09:00:00.000Z"
  },
  {
    "id": "condo-118",
    "title": "ให้เช่า Taka Haus 1 ห้องนอน แต่งครบ ใกล้ BTS ปุณณวิถี",
    "projectName": "Taka Haus",
    "type": "rent",
    "status": "active",
    "price": 30000,
    "areaSqm": 37,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 23,
    "zone": "อ่อนนุช / พระโขนง",
    "nearStation": "BTS ปุณณวิถี",
    "address": "ย่านอ่อนนุช / พระโขนง กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ปุณณวิถี เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-06T09:00:00.000Z",
    "updatedAt": "2026-12-06T09:00:00.000Z"
  },
  {
    "id": "condo-119",
    "title": "ขายคอนโด Scope Langsuan 2 ห้องนอน แต่งครบ ใกล้ BTS ชิดลม",
    "projectName": "Scope Langsuan",
    "type": "sale",
    "status": "active",
    "price": 8000000,
    "areaSqm": 60,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 26,
    "zone": "ปทุมวัน / สยาม / ชิดลม",
    "nearStation": "BTS ชิดลม",
    "address": "ย่านปทุมวัน / สยาม / ชิดลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ชิดลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-07T09:00:00.000Z",
    "updatedAt": "2026-12-07T09:00:00.000Z"
  },
  {
    "id": "condo-120",
    "title": "ให้เช่า Life Ladprao Valley 1 ห้องนอน แต่งครบ ใกล้ MRT พหลโยธิน",
    "projectName": "Life Ladprao Valley",
    "type": "rent",
    "status": "active",
    "price": 37000,
    "areaSqm": 39,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 29,
    "zone": "ลาดพร้าว / จตุจักร",
    "nearStation": "MRT พหลโยธิน",
    "address": "ย่านลาดพร้าว / จตุจักร กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พหลโยธิน เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-08T09:00:00.000Z",
    "updatedAt": "2026-12-08T09:00:00.000Z"
  },
  {
    "id": "condo-121",
    "title": "ขายคอนโด Ideo Q Victory สตูดิโอ แต่งครบ ใกล้ BTS เจริญนคร",
    "projectName": "Ideo Q Victory",
    "type": "sale",
    "status": "active",
    "price": 9700000,
    "areaSqm": 29,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 32,
    "zone": "ธนบุรี / ริมแม่น้ำเจ้าพระยา",
    "nearStation": "BTS เจริญนคร",
    "address": "ย่านธนบุรี / ริมแม่น้ำเจ้าพระยา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS เจริญนคร เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-09T09:00:00.000Z",
    "updatedAt": "2026-12-09T09:00:00.000Z"
  },
  {
    "id": "condo-122",
    "title": "ให้เช่า Park Origin Phrom Phong 2 ห้องนอน แต่งครบ ใกล้ BTS อโศก",
    "projectName": "Park Origin Phrom Phong",
    "type": "rent",
    "status": "active",
    "price": 12500,
    "areaSqm": 63,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 35,
    "zone": "สุขุมวิท / อโศก / พร้อมพงษ์",
    "nearStation": "BTS อโศก",
    "address": "ย่านสุขุมวิท / อโศก / พร้อมพงษ์ กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS อโศก เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-10T09:00:00.000Z",
    "updatedAt": "2026-12-10T09:00:00.000Z"
  },
  {
    "id": "condo-123",
    "title": "ขายคอนโด The Crest Sukhumvit 34 1 ห้องนอน แต่งครบ ใกล้ BTS ทองหล่อ",
    "projectName": "The Crest Sukhumvit 34",
    "type": "sale",
    "status": "active",
    "price": 2900000,
    "areaSqm": 34,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 10,
    "zone": "ทองหล่อ / เอกมัย",
    "nearStation": "BTS ทองหล่อ",
    "address": "ย่านทองหล่อ / เอกมัย กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ทองหล่อ เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-11T09:00:00.000Z",
    "updatedAt": "2026-12-11T09:00:00.000Z"
  },
  {
    "id": "condo-124",
    "title": "ให้เช่า The Lofts Silom 1 ห้องนอน แต่งครบ ใกล้ MRT สีลม",
    "projectName": "The Lofts Silom",
    "type": "rent",
    "status": "active",
    "price": 19500,
    "areaSqm": 35,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 13,
    "zone": "สาทร / สีลม",
    "nearStation": "MRT สีลม",
    "address": "ย่านสาทร / สีลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT สีลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-12T09:00:00.000Z",
    "updatedAt": "2026-12-12T09:00:00.000Z"
  },
  {
    "id": "condo-125",
    "title": "ขายคอนโด Rhythm Asoke 2 สตูดิโอ แต่งครบ ใกล้ MRT พระราม 9",
    "projectName": "Rhythm Asoke 2",
    "type": "sale",
    "status": "active",
    "price": 4600000,
    "areaSqm": 28,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 16,
    "zone": "พระราม 9 / รัชดา",
    "nearStation": "MRT พระราม 9",
    "address": "ย่านพระราม 9 / รัชดา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พระราม 9 เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "เลี้ยงสัตว์ได้",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-13T09:00:00.000Z",
    "updatedAt": "2026-12-13T09:00:00.000Z"
  },
  {
    "id": "condo-126",
    "title": "ให้เช่า The Line Phahol-Pradipat 1 ห้องนอน แต่งครบ ใกล้ BTS สนามเป้า",
    "projectName": "The Line Phahol-Pradipat",
    "type": "rent",
    "status": "active",
    "price": 26500,
    "areaSqm": 37,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 19,
    "zone": "อารีย์ / พหลโยธิน",
    "nearStation": "BTS สนามเป้า",
    "address": "ย่านอารีย์ / พหลโยธิน กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS สนามเป้า เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-14T09:00:00.000Z",
    "updatedAt": "2026-12-14T09:00:00.000Z"
  },
  {
    "id": "condo-127",
    "title": "ขายคอนโด Kawa Haus 1 ห้องนอน แต่งครบ ใกล้ BTS ปุณณวิถี",
    "projectName": "Kawa Haus",
    "type": "sale",
    "status": "active",
    "price": 6300000,
    "areaSqm": 38,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 22,
    "zone": "อ่อนนุช / พระโขนง",
    "nearStation": "BTS ปุณณวิถี",
    "address": "ย่านอ่อนนุช / พระโขนง กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ปุณณวิถี เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-15T09:00:00.000Z",
    "updatedAt": "2026-12-15T09:00:00.000Z"
  },
  {
    "id": "condo-128",
    "title": "ให้เช่า 28 Chidlom 2 ห้องนอน แต่งครบ ใกล้ BTS ชิดลม",
    "projectName": "28 Chidlom",
    "type": "rent",
    "status": "active",
    "price": 33500,
    "areaSqm": 57,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 25,
    "zone": "ปทุมวัน / สยาม / ชิดลม",
    "nearStation": "BTS ชิดลม",
    "address": "ย่านปทุมวัน / สยาม / ชิดลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ชิดลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-01T09:00:00.000Z",
    "updatedAt": "2026-12-01T09:00:00.000Z"
  },
  {
    "id": "condo-129",
    "title": "ขายคอนโด M Ladprao สตูดิโอ แต่งครบ ใกล้ MRT พหลโยธิน",
    "projectName": "M Ladprao",
    "type": "sale",
    "status": "active",
    "price": 8000000,
    "areaSqm": 27,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 28,
    "zone": "ลาดพร้าว / จตุจักร",
    "nearStation": "MRT พหลโยธิน",
    "address": "ย่านลาดพร้าว / จตุจักร กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พหลโยธิน เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-02T09:00:00.000Z",
    "updatedAt": "2026-12-02T09:00:00.000Z"
  },
  {
    "id": "condo-130",
    "title": "ให้เช่า Supalai Premier Charoen Nakhon 1 ห้องนอน แต่งครบ ใกล้ BTS เจริญนคร",
    "projectName": "Supalai Premier Charoen Nakhon",
    "type": "rent",
    "status": "active",
    "price": 40500,
    "areaSqm": 33,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 31,
    "zone": "ธนบุรี / ริมแม่น้ำเจ้าพระยา",
    "nearStation": "BTS เจริญนคร",
    "address": "ย่านธนบุรี / ริมแม่น้ำเจ้าพระยา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS เจริญนคร เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-03T09:00:00.000Z",
    "updatedAt": "2026-12-03T09:00:00.000Z"
  },
  {
    "id": "condo-131",
    "title": "ขายคอนโด Celes Asoke 2 ห้องนอน แต่งครบ ใกล้ BTS อโศก",
    "projectName": "Celes Asoke",
    "type": "sale",
    "status": "active",
    "price": 9700000,
    "areaSqm": 60,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 34,
    "zone": "สุขุมวิท / อโศก / พร้อมพงษ์",
    "nearStation": "BTS อโศก",
    "address": "ย่านสุขุมวิท / อโศก / พร้อมพงษ์ กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS อโศก เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-04T09:00:00.000Z",
    "updatedAt": "2026-12-04T09:00:00.000Z"
  },
  {
    "id": "condo-132",
    "title": "ให้เช่า Beatniq Sukhumvit 32 1 ห้องนอน แต่งครบ ใกล้ BTS เอกมัย",
    "projectName": "Beatniq Sukhumvit 32",
    "type": "rent",
    "status": "active",
    "price": 16000,
    "areaSqm": 35,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 9,
    "zone": "ทองหล่อ / เอกมัย",
    "nearStation": "BTS เอกมัย",
    "address": "ย่านทองหล่อ / เอกมัย กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS เอกมัย เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-05T09:00:00.000Z",
    "updatedAt": "2026-12-05T09:00:00.000Z"
  },
  {
    "id": "condo-133",
    "title": "ขายคอนโด The Ritz-Carlton Residences สตูดิโอ แต่งครบ ใกล้ MRT สีลม",
    "projectName": "The Ritz-Carlton Residences",
    "type": "sale",
    "status": "active",
    "price": 2900000,
    "areaSqm": 26,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 12,
    "zone": "สาทร / สีลม",
    "nearStation": "MRT สีลม",
    "address": "ย่านสาทร / สีลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT สีลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-06T09:00:00.000Z",
    "updatedAt": "2026-12-06T09:00:00.000Z"
  },
  {
    "id": "condo-134",
    "title": "ให้เช่า Noble Revolve Ratchada 2 ห้องนอน แต่งครบ ใกล้ MRT พระราม 9",
    "projectName": "Noble Revolve Ratchada",
    "type": "rent",
    "status": "active",
    "price": 23000,
    "areaSqm": 63,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 15,
    "zone": "พระราม 9 / รัชดา",
    "nearStation": "MRT พระราม 9",
    "address": "ย่านพระราม 9 / รัชดา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พระราม 9 เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-07T09:00:00.000Z",
    "updatedAt": "2026-12-07T09:00:00.000Z"
  },
  {
    "id": "condo-135",
    "title": "ขายคอนโด Savvi Pahol-Ari 1 ห้องนอน แต่งครบ ใกล้ BTS สนามเป้า",
    "projectName": "Savvi Pahol-Ari",
    "type": "sale",
    "status": "active",
    "price": 4600000,
    "areaSqm": 38,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 18,
    "zone": "อารีย์ / พหลโยธิน",
    "nearStation": "BTS สนามเป้า",
    "address": "ย่านอารีย์ / พหลโยธิน กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS สนามเป้า เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด"
    ],
    "images": [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-08T09:00:00.000Z",
    "updatedAt": "2026-12-08T09:00:00.000Z"
  },
  {
    "id": "condo-136",
    "title": "ให้เช่า Oka Haus 1 ห้องนอน แต่งครบ ใกล้ BTS ปุณณวิถี",
    "projectName": "Oka Haus",
    "type": "rent",
    "status": "active",
    "price": 30000,
    "areaSqm": 39,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 21,
    "zone": "อ่อนนุช / พระโขนง",
    "nearStation": "BTS ปุณณวิถี",
    "address": "ย่านอ่อนนุช / พระโขนง กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ปุณณวิถี เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-09T09:00:00.000Z",
    "updatedAt": "2026-12-09T09:00:00.000Z"
  },
  {
    "id": "condo-137",
    "title": "ขายคอนโด Wish Signature Midtown สตูดิโอ แต่งครบ ใกล้ BTS ชิดลม",
    "projectName": "Wish Signature Midtown",
    "type": "sale",
    "status": "active",
    "price": 6300000,
    "areaSqm": 30,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 24,
    "zone": "ปทุมวัน / สยาม / ชิดลม",
    "nearStation": "BTS ชิดลม",
    "address": "ย่านปทุมวัน / สยาม / ชิดลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ชิดลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "เลี้ยงสัตว์ได้",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-10T09:00:00.000Z",
    "updatedAt": "2026-12-10T09:00:00.000Z"
  },
  {
    "id": "condo-138",
    "title": "ให้เช่า The Saint Residences 1 ห้องนอน แต่งครบ ใกล้ MRT พหลโยธิน",
    "projectName": "The Saint Residences",
    "type": "rent",
    "status": "active",
    "price": 37000,
    "areaSqm": 33,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 27,
    "zone": "ลาดพร้าว / จตุจักร",
    "nearStation": "MRT พหลโยธิน",
    "address": "ย่านลาดพร้าว / จตุจักร กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT พหลโยธิน เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-11T09:00:00.000Z",
    "updatedAt": "2026-12-11T09:00:00.000Z"
  },
  {
    "id": "condo-139",
    "title": "ขายคอนโด Banyan Tree Residences 1 ห้องนอน แต่งครบ ใกล้ BTS เจริญนคร",
    "projectName": "Banyan Tree Residences",
    "type": "sale",
    "status": "active",
    "price": 8000000,
    "areaSqm": 34,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 30,
    "zone": "ธนบุรี / ริมแม่น้ำเจ้าพระยา",
    "nearStation": "BTS เจริญนคร",
    "address": "ย่านธนบุรี / ริมแม่น้ำเจ้าพระยา กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS เจริญนคร เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด"
    ],
    "images": [
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "Bangkok Prime Agent",
      "phone": "092-555-8899",
      "lineId": "bkkprime"
    },
    "createdAt": "2026-12-12T09:00:00.000Z",
    "updatedAt": "2026-12-12T09:00:00.000Z"
  },
  {
    "id": "condo-140",
    "title": "ให้เช่า Noble BE19 2 ห้องนอน แต่งครบ ใกล้ BTS อโศก",
    "projectName": "Noble BE19",
    "type": "rent",
    "status": "active",
    "price": 12500,
    "areaSqm": 57,
    "bedrooms": 2,
    "bathrooms": 2,
    "floor": 33,
    "zone": "สุขุมวิท / อโศก / พร้อมพงษ์",
    "nearStation": "BTS อโศก",
    "address": "ย่านสุขุมวิท / อโศก / พร้อมพงษ์ กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS อโศก เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "เลี้ยงสัตว์ได้"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณศุภชัย (เจ้าของห้อง)",
      "phone": "086-999-1122",
      "lineId": "supachai.condo"
    },
    "createdAt": "2026-12-13T09:00:00.000Z",
    "updatedAt": "2026-12-13T09:00:00.000Z"
  },
  {
    "id": "condo-141",
    "title": "ขายคอนโด Hyde Heritage Thonglor สตูดิโอ แต่งครบ ใกล้ BTS ทองหล่อ",
    "projectName": "Hyde Heritage Thonglor",
    "type": "sale",
    "status": "active",
    "price": 9700000,
    "areaSqm": 29,
    "bedrooms": 0,
    "bathrooms": 1,
    "floor": 8,
    "zone": "ทองหล่อ / เอกมัย",
    "nearStation": "BTS ทองหล่อ",
    "address": "ย่านทองหล่อ / เอกมัย กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ BTS ทองหล่อ เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT",
      "ครัวปิด",
      "EV Charger"
    ],
    "images": [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณธนวัฒน์ (เจ้าของขายเอง)",
      "phone": "081-234-5678",
      "lineId": "thanawat.c"
    },
    "createdAt": "2026-12-14T09:00:00.000Z",
    "updatedAt": "2026-12-14T09:00:00.000Z"
  },
  {
    "id": "condo-142",
    "title": "ให้เช่า Ashton Silom 1 ห้องนอน แต่งครบ ใกล้ MRT สีลม",
    "projectName": "Ashton Silom",
    "type": "rent",
    "status": "active",
    "price": 19500,
    "areaSqm": 37,
    "bedrooms": 1,
    "bathrooms": 1,
    "floor": 11,
    "zone": "สาทร / สีลม",
    "nearStation": "MRT สีลม",
    "address": "ย่านสาทร / สีลม กรุงเทพฯ",
    "description": "ห้องสวยพร้อมเข้าอยู่ วิวเมืองโล่ง เดินทางสะดวกใกล้ MRT สีลม เฟอร์นิเจอร์และเครื่องใช้ไฟฟ้าครบชุด",
    "amenities": [
      "สระว่ายน้ำ",
      "ฟิตเนส",
      "ที่จอดรถ",
      "รปภ. 24 ชม.",
      "ใกล้ BTS/MRT"
    ],
    "images": [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80"
    ],
    "contact": {
      "name": "คุณพิมพ์มาดา (เจ้าของปล่อยเอง)",
      "phone": "089-765-4321",
      "lineId": "pimmada.home"
    },
    "createdAt": "2026-12-15T09:00:00.000Z",
    "updatedAt": "2026-12-15T09:00:00.000Z"
  }
];

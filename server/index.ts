import cors from 'cors';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CondoFormData, CondoListing } from '../src/types/condo.js';
import { SEED_LISTINGS } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serveWeb = process.argv.includes('--serve-web');
const DATA_DIR = process.env.CONDO_DATA_DIR || (serveWeb
  ? path.join(__dirname, '..', '.demo-data')
  : path.join(__dirname, 'data'));
const DATA_FILE = path.join(DATA_DIR, 'listings.json');

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

async function ensureDataFile(): Promise<CondoListing[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as CondoListing[];
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(SEED_LISTINGS, null, 2), 'utf-8');
    return SEED_LISTINGS;
  }
}

async function readListings(): Promise<CondoListing[]> {
  return ensureDataFile();
}

async function writeListings(listings: CondoListing[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(listings, null, 2), 'utf-8');
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/listings', async (req, res) => {
  try {
    let listings = await readListings();
    const {
      type,
      q,
      minPrice,
      maxPrice,
      bedrooms,
      zone,
      status,
      sort = 'newest',
    } = req.query as Record<string, string | undefined>;

    if (type && (type === 'sale' || type === 'rent')) {
      listings = listings.filter((item) => item.type === type);
    }

    if (status && (status === 'active' || status === 'closed')) {
      listings = listings.filter((item) => item.status === status);
    }

    if (zone && zone !== 'all') {
      listings = listings.filter((item) => item.zone === zone);
    }

    if (bedrooms && bedrooms !== 'all') {
      const br = Number(bedrooms);
      if (br >= 3) {
        listings = listings.filter((item) => item.bedrooms >= 3);
      } else if (!Number.isNaN(br)) {
        listings = listings.filter((item) => item.bedrooms === br);
      }
    }

    if (minPrice) {
      const min = Number(minPrice);
      if (!Number.isNaN(min)) {
        listings = listings.filter((item) => item.price >= min);
      }
    }

    if (maxPrice) {
      const max = Number(maxPrice);
      if (!Number.isNaN(max)) {
        listings = listings.filter((item) => item.price <= max);
      }
    }

    if (q && q.trim()) {
      const keyword = q.trim().toLowerCase();
      listings = listings.filter((item) =>
        [
          item.title,
          item.projectName,
          item.zone,
          item.nearStation,
          item.address,
          item.description,
        ]
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      );
    }

    if (sort === 'price_asc') {
      listings.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      listings.sort((a, b) => b.price - a.price);
    } else {
      listings.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    res.json(listings);
  } catch (err) {
    console.error('GET /api/listings error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลประกาศได้' });
  }
});

app.get('/api/listings/:id', async (req, res) => {
  try {
    const listings = await readListings();
    const found = listings.find((item) => item.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'ไม่พบประกาศที่ต้องการ' });
      return;
    }
    res.json(found);
  } catch (err) {
    console.error('GET /api/listings/:id error:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการโหลดข้อมูล' });
  }
});

app.post('/api/listings', async (req, res) => {
  try {
    const body = req.body as CondoFormData & { ownerToken?: string };
    if (
      !body.title?.trim() ||
      !body.projectName?.trim() ||
      !body.price ||
      Number(body.price) <= 0 ||
      !body.contact?.name?.trim() ||
      !body.contact?.phone?.trim()
    ) {
      res.status(400).json({ error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
      return;
    }

    const now = new Date().toISOString();
    const newListing: CondoListing = {
      id: `condo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: body.title.trim(),
      projectName: body.projectName.trim(),
      type: body.type === 'rent' ? 'rent' : 'sale',
      status: 'active',
      price: Number(body.price),
      areaSqm: Number(body.areaSqm) || 28,
      bedrooms: Number(body.bedrooms) ?? 1,
      bathrooms: Number(body.bathrooms) || 1,
      floor: Number(body.floor) || 1,
      zone: body.zone?.trim() || 'อื่นๆ',
      nearStation: body.nearStation?.trim() || '-',
      address: body.address?.trim() || '',
      description: body.description?.trim() || '',
      amenities: Array.isArray(body.amenities) ? body.amenities : [],
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : [
              'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
            ],
      contact: {
        name: body.contact.name.trim(),
        phone: body.contact.phone.trim(),
        lineId: body.contact.lineId?.trim() || '',
      },
      ownerToken: body.ownerToken,
      createdAt: now,
      updatedAt: now,
    };

    const listings = await readListings();
    listings.unshift(newListing);
    await writeListings(listings);

    res.status(201).json(newListing);
  } catch (err) {
    console.error('POST /api/listings error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกประกาศได้' });
  }
});

app.put('/api/listings/:id', async (req, res) => {
  try {
    const listings = await readListings();
    const index = listings.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'ไม่พบประกาศที่ต้องการแก้ไข' });
      return;
    }

    const existing = listings[index];
    const body = req.body as Partial<CondoListing>;
    const updated: CondoListing = {
      ...existing,
      ...body,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    listings[index] = updated;
    await writeListings(listings);
    res.json(updated);
  } catch (err) {
    console.error('PUT /api/listings/:id error:', err);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตประกาศได้' });
  }
});

app.delete('/api/listings/:id', async (req, res) => {
  try {
    const listings = await readListings();
    const nextListings = listings.filter((item) => item.id !== req.params.id);
    if (nextListings.length === listings.length) {
      res.status(404).json({ error: 'ไม่พบประกาศที่ต้องการลบ' });
      return;
    }
    await writeListings(nextListings);
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    console.error('DELETE /api/listings/:id error:', err);
    res.status(500).json({ error: 'ไม่สามารถลบประกาศได้' });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

if (serveWeb) {
  const webRoot = path.join(__dirname, '..', 'dist');
  const index = path.join(webRoot, 'index.html');
  await fs.access(index);
  app.use(express.static(webRoot));
  app.get('/{*route}', (req, res, next) => {
    if (path.extname(req.path)) return next();
    res.sendFile(index);
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CondoHub ${serveWeb ? 'web and API' : 'API'} running on port ${PORT}`);
});

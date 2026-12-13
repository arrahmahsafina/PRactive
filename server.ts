import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

type MenteeStage = 'Mahasiswa Komunikasi' | 'Fresh Graduate' | 'Praktisi Junior';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  stage: MenteeStage;
  role: 'member' | 'guest';
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface PublicUser {
  id: string;
  name: string;
  email: string;
  stage: MenteeStage;
  role: 'member' | 'guest';
}

interface ActionItemRecord {
  id: string;
  text: string;
  done: boolean;
  targetDate?: string;
}

interface SessionSummaryRecord {
  guidancePoints: string[];
  strategyRecommendation: string;
  actionItems: ActionItemRecord[];
  authoredBy?: string;
  authorRole?: 'practitioner' | 'mentee';
  menteeNote?: string;
  updatedAt: string;
}

interface ReviewItemRecord {
  id: string;
  reviewerName: string;
  reviewerStage: MenteeStage;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
}

interface BookingSessionRecord {
  id: string;
  ownerId: string;
  mentorId: string;
  menteeName: string;
  menteeStage: MenteeStage;
  topic: string;
  date: string;
  timeSlot: string;
  mode: 'Online' | 'Offline';
  location: string;
  brief: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  summary?: SessionSummaryRecord;
  review?: ReviewItemRecord;
  createdAt: string;
}

interface StorePayload {
  users: StoredUser[];
  sessionsByUser: Record<string, BookingSessionRecord[]>;
}

interface AuthedRequest extends Request {
  authUser?: PublicUser;
}

const VALID_STAGES: readonly MenteeStage[] = [
  'Mahasiswa Komunikasi',
  'Fresh Graduate',
  'Praktisi Junior',
];

const VALID_MODES = ['Online', 'Offline'] as const;
const VALID_STATUSES = ['upcoming', 'completed', 'cancelled'] as const;

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'practive-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

function readStore(): StorePayload {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { users: [], sessionsByUser: {} };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StorePayload>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessionsByUser:
        parsed.sessionsByUser && typeof parsed.sessionsByUser === 'object'
          ? parsed.sessionsByUser
          : {},
    };
  } catch {
    return { users: [], sessionsByUser: {} };
  }
}

function writeStore(store: StorePayload): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    stage: user.stage,
    role: user.role,
  };
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPassword(password: string, saltHex: string, expectedHashHex: string): boolean {
  const actualBuf = Buffer.from(hashPassword(password, saltHex), 'hex');
  const expectedBuf = Buffer.from(expectedHashHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function signToken(user: PublicUser): string {
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    stage: user.stage,
    role: user.role,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyToken(token: string): PublicUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as {
      sub?: unknown;
      name?: unknown;
      email?: unknown;
      stage?: unknown;
      role?: unknown;
      exp?: unknown;
    };

    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.name !== 'string' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.stage !== 'string' ||
      !VALID_STAGES.includes(decoded.stage as MenteeStage) ||
      (decoded.role !== 'member' && decoded.role !== 'guest')
    ) {
      return null;
    }

    return {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      stage: decoded.stage as MenteeStage,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

function buildStarterSessions(user: PublicUser): BookingSessionRecord[] {
  return [
    {
      id: `ses-seed-1-${user.id.slice(0, 6)}`,
      ownerId: user.id,
      mentorId: 'mentor-5',
      menteeName: user.name,
      menteeStage: user.stage,
      topic: 'Bedah Pitch Deck & Proposal Kampanye PR',
      date: '2026-12-17',
      timeSlot: '15:30 WIB',
      mode: 'Online',
      location: 'Google Meet (Tautan PRactive Room #PR-504)',
      brief:
        'Sedang menyiapkan proposal kampanye komunikasi publik untuk kompetisi PR tingkat nasional. Membutuhkan masukan pada penentuan insight audiens dan penyusunan metrik evaluasi agar tidak berhenti di angka AVE.',
      status: 'upcoming',
      createdAt: '2026-12-12T10:00:00Z',
    },
    {
      id: `ses-seed-2-${user.id.slice(0, 6)}`,
      ownerId: user.id,
      mentorId: 'mentor-3',
      menteeName: user.name,
      menteeStage: user.stage,
      topic: 'Menulis Press Release yang Layak Muat',
      date: '2026-12-08',
      timeSlot: '17:00 WIB',
      mode: 'Offline',
      location: 'Area SCBD / Senopati, Jakarta Selatan',
      brief:
        'Ingin mereview 2 draf siaran pers untuk portofolio magang Media Relations sekaligus belajar cara melakukan follow-up yang sopan ke jurnalis desk ekonomi.',
      status: 'completed',
      createdAt: '2026-12-04T09:15:00Z',
    },
    {
      id: `ses-seed-3-${user.id.slice(0, 6)}`,
      ownerId: user.id,
      mentorId: 'mentor-6',
      menteeName: user.name,
      menteeStage: user.stage,
      topic: 'Simulasi Penyusunan Holding Statement Krisis',
      date: '2026-11-29',
      timeSlot: '14:00 WIB',
      mode: 'Online',
      location: 'Google Meet (Tautan PRactive Room #PR-219)',
      brief:
        'Mempelajari langkah 60 menit pertama ketika terjadi keluhan layanan yang viral di media sosial sebelum fakta internal terverifikasi sepenuhnya.',
      status: 'completed',
      summary: {
        authoredBy: 'Ratna Dewi Kartika (Principal Crisis Advisor)',
        authorRole: 'practitioner',
        guidancePoints: [
          'Pisahkan komunikasi empati publik dengan investigasi teknis internal—jangan menunggu investigasi rampung 100% baru bersuara.',
          'Gunakan prinsip 3C pada holding statement: Concern (empati), Commitment (komitmen penanganan), dan Channel (kanal resmi pembaruan).',
          'Tetapkan satu juru bicara tunggal dan selaraskan FAQ tim customer service sebelum rilis dipublikasikan.',
        ],
        strategyRecommendation:
          'Terapkan kerangka Respons 2 Jam Pertama berbasis kategori isu (Tier 1–3). Untuk isu viral layanan, fokus pada pengakuan kendala secara terbuka tanpa spekulasi penyebab, lalu kunci jadwal pembaruan berkala setiap 4 jam di kanal resmi.',
        actionItems: [
          {
            id: 'act-1',
            text: 'Susun template holding statement 150 kata untuk 3 skenario isu utama perusahaan.',
            done: true,
            targetDate: '2026-12-03',
          },
          {
            id: 'act-2',
            text: 'Buat matriks eskalasi kontak cepat antara tim PR, Legal, dan Operasional.',
            done: false,
            targetDate: '2026-12-18',
          },
        ],
        updatedAt: '2026-11-29T15:10:00Z',
      },
      review: {
        id: `rev-seed-3-${user.id.slice(0, 6)}`,
        reviewerName: user.name,
        reviewerStage: user.stage,
        rating: 5,
        tags: ['Strategi Tajam', 'Studi Kasus Relevan', 'Praktis & Aplikatif'],
        comment:
          'Sesi simulasi bersama Ibu Ratna sangat terstruktur. Kerangka 3C untuk holding statement langsung saya masukkan ke studi kasus portofolio.',
        createdAt: '2026-11-29',
      },
      createdAt: '2026-11-26T08:00:00Z',
    },
  ];
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Silakan masuk terlebih dahulu.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi masuk tidak valid atau telah berakhir.' });
    return;
  }
  req.authUser = user;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Auth routes
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const stage = typeof body?.stage === 'string' ? body.stage : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Nama lengkap harus diisi (2–80 karakter).' });
      return;
    }
    if (!isValidEmail(email) || email.length > 120) {
      res.status(400).json({ error: 'Format email tidak valid.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Kata sandi minimal 8 karakter.' });
      return;
    }
    if (!VALID_STAGES.includes(stage as MenteeStage)) {
      res.status(400).json({ error: 'Pilih peran/tahap karier yang valid.' });
      return;
    }

    const store = readStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Email tersebut sudah terdaftar. Silakan masuk.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      stage: stage as MenteeStage,
      role: 'member',
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      createdAt: new Date().toISOString(),
    };

    const publicUser = toPublicUser(newUser);
    store.users.push(newUser);
    store.sessionsByUser[newUser.id] = buildStarterSessions(publicUser);
    writeStore(store);

    const token = signToken(publicUser);
    res.status(201).json({ token, user: publicUser });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || password.length === 0 || password.length > 128) {
      res.status(400).json({ error: 'Masukkan email dan kata sandi yang valid.' });
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.email === email && u.role === 'member');
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Email atau kata sandi tidak sesuai.' });
      return;
    }

    const publicUser = toPublicUser(user);
    if (!store.sessionsByUser[user.id]) {
      store.sessionsByUser[user.id] = buildStarterSessions(publicUser);
      writeStore(store);
    }

    const token = signToken(publicUser);
    res.json({ token, user: publicUser });
  });

  app.post('/api/auth/guest', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const requestedName =
      typeof body?.name === 'string' && body.name.trim().length >= 2
        ? body.name.trim().slice(0, 80)
        : 'Safina Arrahmah';
    const requestedStage =
      typeof body?.stage === 'string' && VALID_STAGES.includes(body.stage as MenteeStage)
        ? (body.stage as MenteeStage)
        : 'Mahasiswa Komunikasi';

    const guestId = `guest-${crypto.randomUUID()}`;
    const guestUser: PublicUser = {
      id: guestId,
      name: requestedName,
      email: `${guestId}@preview.practive.local`,
      stage: requestedStage,
      role: 'guest',
    };

    const store = readStore();
    store.sessionsByUser[guestId] = buildStarterSessions(guestUser);
    writeStore(store);

    const token = signToken(guestUser);
    res.json({ token, user: guestUser });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  // Protected session routes
  app.get('/api/sessions', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const store = readStore();
    const list = store.sessionsByUser[user.id] ?? buildStarterSessions(user);
    if (!store.sessionsByUser[user.id]) {
      store.sessionsByUser[user.id] = list;
      writeStore(store);
    }
    res.json({ sessions: list });
  });

  app.post('/api/sessions', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body as Record<string, unknown>;

    const mentorId = typeof body?.mentorId === 'string' ? body.mentorId.trim() : '';
    const menteeName = typeof body?.menteeName === 'string' ? body.menteeName.trim() : user.name;
    const menteeStage = typeof body?.menteeStage === 'string' ? body.menteeStage : user.stage;
    const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
    const date = typeof body?.date === 'string' ? body.date.trim() : '';
    const timeSlot = typeof body?.timeSlot === 'string' ? body.timeSlot.trim() : '';
    const mode = typeof body?.mode === 'string' ? body.mode : '';
    const location = typeof body?.location === 'string' ? body.location.trim() : '';
    const brief = typeof body?.brief === 'string' ? body.brief.trim() : '';

    if (
      !mentorId ||
      !menteeName ||
      !VALID_STAGES.includes(menteeStage as MenteeStage) ||
      !topic ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !timeSlot ||
      !VALID_MODES.includes(mode as (typeof VALID_MODES)[number]) ||
      !location ||
      brief.length < 5
    ) {
      res.status(400).json({ error: 'Data pemesanan sesi tidak lengkap atau tidak valid.' });
      return;
    }

    const newSession: BookingSessionRecord = {
      id: `ses-${crypto.randomUUID()}`,
      ownerId: user.id,
      mentorId,
      menteeName: menteeName.slice(0, 80),
      menteeStage: menteeStage as MenteeStage,
      topic: topic.slice(0, 140),
      date,
      timeSlot: timeSlot.slice(0, 30),
      mode: mode as 'Online' | 'Offline',
      location: location.slice(0, 200),
      brief: brief.slice(0, 1200),
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    const existing = store.sessionsByUser[user.id] ?? [];
    store.sessionsByUser[user.id] = [newSession, ...existing];
    writeStore(store);

    res.status(201).json({ session: newSession });
  });

  app.patch('/api/sessions/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const sessionId = req.params.id;
    const body = req.body as Record<string, unknown>;

    const store = readStore();
    const userSessions = store.sessionsByUser[user.id] ?? [];
    const index = userSessions.findIndex((s) => s.id === sessionId && s.ownerId === user.id);

    if (index === -1) {
      res.status(404).json({ error: 'Sesi konsultasi tidak ditemukan.' });
      return;
    }

    const current = userSessions[index];
    const updated: BookingSessionRecord = { ...current };

    if (typeof body?.status === 'string') {
      if (!VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])) {
        res.status(400).json({ error: 'Status sesi tidak valid.' });
        return;
      }
      updated.status = body.status as 'upcoming' | 'completed' | 'cancelled';
    }

    if (body?.summary !== undefined) {
      const s = body.summary as Record<string, unknown>;
      if (
        !s ||
        !Array.isArray(s.guidancePoints) ||
        typeof s.strategyRecommendation !== 'string' ||
        !Array.isArray(s.actionItems)
      ) {
        res.status(400).json({ error: 'Format Session Summary tidak valid.' });
        return;
      }
      updated.summary = {
        guidancePoints: s.guidancePoints.filter((p): p is string => typeof p === 'string' && p.trim().length > 0),
        strategyRecommendation: s.strategyRecommendation.trim(),
        actionItems: s.actionItems
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
          .map((a) => ({
            id: typeof a.id === 'string' ? a.id : `act-${crypto.randomUUID()}`,
            text: typeof a.text === 'string' ? a.text.trim() : '',
            done: Boolean(a.done),
            targetDate: typeof a.targetDate === 'string' ? a.targetDate : undefined,
          }))
          .filter((a) => a.text.length > 0),
        authoredBy: typeof s.authoredBy === 'string' ? s.authoredBy : undefined,
        authorRole: s.authorRole === 'mentee' ? 'mentee' : 'practitioner',
        menteeNote: typeof s.menteeNote === 'string' ? s.menteeNote : undefined,
        updatedAt: new Date().toISOString(),
      };
    }

    if (body?.review !== undefined) {
      const r = body.review as Record<string, unknown>;
      if (
        !r ||
        typeof r.rating !== 'number' ||
        r.rating < 1 ||
        r.rating > 5 ||
        typeof r.comment !== 'string' ||
        !Array.isArray(r.tags)
      ) {
        res.status(400).json({ error: 'Format ulasan tidak valid.' });
        return;
      }
      updated.review = {
        id: typeof r.id === 'string' ? r.id : `rev-${crypto.randomUUID()}`,
        reviewerName: typeof r.reviewerName === 'string' ? r.reviewerName.trim() : user.name,
        reviewerStage:
          typeof r.reviewerStage === 'string' && VALID_STAGES.includes(r.reviewerStage as MenteeStage)
            ? (r.reviewerStage as MenteeStage)
            : user.stage,
        rating: Math.round(r.rating),
        tags: r.tags.filter((t): t is string => typeof t === 'string'),
        comment: r.comment.trim().slice(0, 1000),
        createdAt:
          typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString().slice(0, 10),
      };
    }

    userSessions[index] = updated;
    store.sessionsByUser[user.id] = userSessions;
    writeStore(store);

    res.json({ session: updated });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`PRactive server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PRactive server:', err);
  process.exit(1);
});

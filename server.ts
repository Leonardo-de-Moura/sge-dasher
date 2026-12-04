import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = 3000;
const HOST = '0.0.0.0';
const JWT_SIGNING_KEY = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const REFRESH_COOKIE_NAME = 'sge_refresh';

type CanonicalRole = 'Aluno' | 'Professor' | 'Administrador';

const ROLE_LEVEL: Record<CanonicalRole, number> = {
  Aluno: 1,
  Professor: 2,
  Administrador: 3,
};

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: CanonicalRole;
  matricula?: string;
  siape?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailConfirmed: boolean;
  createdAt: string;
}

interface StoredActivity {
  id: string;
  title: string;
  time: string;
  speaker?: string;
  location?: string;
}

interface StoredEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  modality: 'Presencial' | 'Online' | 'Híbrido';
  startDate: string;
  endDate?: string;
  dayMonth?: string;
  workload: string;
  location: string;
  totalSlots: number;
  enrolledSlots: number;
  status: 'Aberto' | 'Esgotado' | 'Encerrado' | 'Cancelado';
  organizerId?: string;
  organizerName?: string;
  organizerEmail?: string;
  activities: StoredActivity[];
}

interface StoredRegistration {
  id: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  date: string;
  status: 'confirmado' | 'pendente' | 'cancelado';
  ticketCode: string;
}

interface StoredAttendance {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  email: string;
  matricula: string;
  status: 'presente' | 'ausente' | 'pendente';
  certificateIssued: boolean;
}

interface StoredQrCode {
  eventId: string;
  eventTitle: string;
  token: string;
  generatedAt: string;
  expiresAt: string;
  isActive: boolean;
}

interface StoredCertificate {
  id: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  issueDate: string;
  workload: string;
  validationCode: string;
  participantName: string;
  participantEmail: string;
  status: 'Valido' | 'Revogado';
}

interface AuditLogEntry {
  id: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetLabel: string;
  createdAt: string;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function createSignedAccessToken(user: StoredUser): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60,
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SIGNING_KEY)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

function verifySignedAccessToken(token: string): { sub: string; role: CanonicalRole } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SIGNING_KEY)
    .update(`${header}.${payload}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub: string;
      role: CanonicalRole;
      exp: number;
    };
    if (!parsed.sub || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { sub: parsed.sub, role: parsed.role };
  } catch {
    return null;
  }
}

const users = new Map<string, StoredUser>();
const refreshTokens = new Map<string, string>(); // refreshToken -> userId
const events = new Map<string, StoredEvent>();
const registrations = new Map<string, StoredRegistration>();
const attendances = new Map<string, StoredAttendance>();
const qrCodes = new Map<string, StoredQrCode>();
const certificates = new Map<string, StoredCertificate>();
const auditLogs: AuditLogEntry[] = [];

function recordAudit(actor: StoredUser, action: string, targetType: string, targetLabel: string): void {
  auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorName: actor.name,
    actorEmail: actor.email,
    action,
    targetType,
    targetLabel,
    createdAt: new Date().toISOString(),
  });
}

function seedInitialData(): void {
  // Seed sample non-login directory profiles (accounts without static plaintext passwords;
  // users register via /cadastro/* or claim Admin via /login/admin first-run setup).
  const sampleStudent: StoredUser = {
    id: 'usr-student-1',
    name: 'Maria Clara Oliveira',
    email: 'maria.clara@aluno.ifce.edu.br',
    passwordHash: '',
    role: 'Aluno',
    matricula: '202410450012',
    isActive: true,
    emailConfirmed: true,
    createdAt: '2026-08-12T10:00:00.000Z',
  };
  const sampleStudent2: StoredUser = {
    id: 'usr-student-2',
    name: 'João Pedro Nascimento',
    email: 'joao.pedro@aluno.ifce.edu.br',
    passwordHash: '',
    role: 'Aluno',
    matricula: '202410450034',
    isActive: true,
    emailConfirmed: false,
    createdAt: '2026-09-03T14:20:00.000Z',
  };
  const sampleTeacher: StoredUser = {
    id: 'usr-teacher-1',
    name: 'Prof. Dr. Carlos Eduardo Lima',
    email: 'carlos.lima@ifce.edu.br',
    passwordHash: '',
    role: 'Professor',
    siape: '1842910',
    isActive: true,
    emailConfirmed: true,
    createdAt: '2026-07-01T09:00:00.000Z',
  };

  users.set(sampleStudent.id, sampleStudent);
  users.set(sampleStudent2.id, sampleStudent2);
  users.set(sampleTeacher.id, sampleTeacher);

  const event1: StoredEvent = {
    id: '1',
    title: 'Semana de Tecnologia e Inovação do IFCE Cedro',
    description:
      'Ciclo de palestras, oficinas práticas e mostra de projetos de pesquisa e extensão em Computação, Mecatrônica e Sistemas Elétricos.',
    category: 'Congresso',
    modality: 'Presencial',
    startDate: '2026-10-20T08:00:00.000Z',
    endDate: '2026-10-22T18:00:00.000Z',
    dayMonth: '20 OUT',
    workload: '20 horas',
    location: 'Auditório Principal - Campus Cedro',
    totalSlots: 120,
    enrolledSlots: 84,
    status: 'Aberto',
    organizerId: sampleTeacher.id,
    organizerName: sampleTeacher.name,
    organizerEmail: sampleTeacher.email,
    activities: [
      {
        id: 'act-1',
        title: 'Abertura: Inteligência Artificial na Educação Pública',
        time: '08:30 - 10:00',
        speaker: 'Prof. Dr. Carlos Eduardo Lima',
        location: 'Auditório Principal',
      },
      {
        id: 'act-2',
        title: 'Oficina de Desenvolvimento Web Moderno',
        time: '14:00 - 17:00',
        speaker: 'Profa. Ma. Fernanda Rocha',
        location: 'Laboratório de Informática 02',
      },
    ],
  };

  const event2: StoredEvent = {
    id: '2',
    title: 'Minicurso de Automação Industrial e IoT',
    description:
      'Introdução prática ao monitoramento de sensores industriais com microcontroladores ESP32 e protocolos MQTT em nuvem.',
    category: 'Minicurso',
    modality: 'Presencial',
    startDate: '2026-11-05T13:30:00.000Z',
    endDate: '2026-11-05T17:30:00.000Z',
    dayMonth: '05 NOV',
    workload: '4 horas',
    location: 'Laboratório de Automação - Bloco B',
    totalSlots: 40,
    enrolledSlots: 28,
    status: 'Aberto',
    organizerId: sampleTeacher.id,
    organizerName: sampleTeacher.name,
    organizerEmail: sampleTeacher.email,
    activities: [
      {
        id: 'act-3',
        title: 'Arquitetura IoT e Integração com Sensores',
        time: '13:30 - 17:30',
        speaker: 'Prof. Me. Roberto Vasconcelos',
        location: 'Laboratório de Automação',
      },
    ],
  };

  const event3: StoredEvent = {
    id: '3',
    title: 'Palestra: Segurança da Informação e LGPD no Setor Público',
    description:
      'Boas práticas de proteção de dados acadêmicos, prevenção contra engenharia social e conformidade com a LGPD.',
    category: 'Palestra',
    modality: 'Híbrido',
    startDate: '2026-11-12T19:00:00.000Z',
    endDate: '2026-11-12T21:00:00.000Z',
    dayMonth: '12 NOV',
    workload: '2 horas',
    location: 'Auditório Central & Transmissão Ao Vivo',
    totalSlots: 200,
    enrolledSlots: 115,
    status: 'Aberto',
    organizerId: sampleTeacher.id,
    organizerName: sampleTeacher.name,
    organizerEmail: sampleTeacher.email,
    activities: [
      {
        id: 'act-4',
        title: 'Exposição e Debate com Especialistas',
        time: '19:00 - 21:00',
        speaker: 'Esp. Thiago Alencar',
        location: 'Auditório Central',
      },
    ],
  };

  events.set(event1.id, event1);
  events.set(event2.id, event2);
  events.set(event3.id, event3);

  registrations.set('reg-1', {
    id: 'reg-1',
    userId: sampleStudent.id,
    eventId: event1.id,
    eventTitle: event1.title,
    date: '20/10/2026',
    status: 'confirmado',
    ticketCode: 'IFCE-2026-0001',
  });
  registrations.set('reg-2', {
    id: 'reg-2',
    userId: sampleStudent2.id,
    eventId: event1.id,
    eventTitle: event1.title,
    date: '20/10/2026',
    status: 'confirmado',
    ticketCode: 'IFCE-2026-0002',
  });

  attendances.set('att-1', {
    id: 'att-1',
    eventId: event1.id,
    userId: sampleStudent.id,
    name: sampleStudent.name,
    email: sampleStudent.email,
    matricula: sampleStudent.matricula || '---',
    status: 'presente',
    certificateIssued: true,
  });
  attendances.set('att-2', {
    id: 'att-2',
    eventId: event1.id,
    userId: sampleStudent2.id,
    name: sampleStudent2.name,
    email: sampleStudent2.email,
    matricula: sampleStudent2.matricula || '---',
    status: 'presente',
    certificateIssued: false,
  });

  qrCodes.set(event1.id, {
    eventId: event1.id,
    eventTitle: event1.title,
    token: 'ifce-cedro-evt1-checkin-2026',
    generatedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
  });

  certificates.set('cert-1', {
    id: 'cert-1',
    userId: sampleStudent.id,
    eventId: event1.id,
    eventTitle: event1.title,
    issueDate: '23/10/2026',
    workload: event1.workload,
    validationCode: 'IFCE-CED-2026-CERT-8F4A92',
    participantName: sampleStudent.name,
    participantEmail: sampleStudent.email,
    status: 'Valido',
  });
}

seedInitialData();

function ok<T>(res: Response, data: T, message: string | null = null, status = 200): void {
  res.status(status).json({
    success: true,
    message,
    data,
    errors: null,
  });
}

function fail(
  res: Response,
  message: string,
  status = 400,
  errors: string[] | null = null
): void {
  res.status(status).json({
    success: false,
    message,
    data: null,
    errors: errors ?? [message],
  });
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    matricula: user.matricula,
    siape: user.siape,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    emailConfirmed: user.emailConfirmed,
    createdAt: user.createdAt,
  };
}

function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.cookie;
  if (!raw) return {};
  const result: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function setRefreshCookie(res: Response, refreshToken: string): void {
  res.setHeader(
    'Set-Cookie',
    `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refreshToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=604800`
  );
}

function clearRefreshCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${REFRESH_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}

function getAuthenticatedUser(req: Request): StoredUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySignedAccessToken(token);
  if (!payload) return null;
  const user = users.get(payload.sub);
  if (!user || !user.isActive) return null;
  return user;
}

function getReqUser(req: object): StoredUser {
  return (req as { currentUser: StoredUser }).currentUser;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    fail(res, 'Sessão não autenticada ou expirada.', 401);
    return;
  }
  (req as Request & { currentUser?: StoredUser }).currentUser = user;
  next();
}

function requireMinRole(minRole: CanonicalRole) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as Request & { currentUser?: StoredUser }).currentUser;
    if (!user) {
      fail(res, 'Sessão não autenticada ou expirada.', 401);
      return;
    }
    if (ROLE_LEVEL[user.role] < ROLE_LEVEL[minRole]) {
      fail(res, 'Você não tem permissão para acessar este recurso.', 403);
      return;
    }
    next();
  };
}

function formatDatePtBr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatTimePtBr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '08:00';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function toPdfAscii(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildMinimalCertificatePdf(cert: StoredCertificate): Buffer {
  const lines = [
    'INSTITUTO FEDERAL DO CEARA - CAMPUS CEDRO',
    'SISTEMA DE GESTAO DE EVENTOS (SGE-IFCE)',
    ' ',
    'CERTIFICADO DE PARTICIPACAO',
    ' ',
    `Certificamos que ${cert.participantName}`,
    `participou do evento: ${cert.eventTitle}`,
    `Carga horaria: ${cert.workload}`,
    `Data de emissao: ${cert.issueDate}`,
    `Codigo de autenticidade: ${cert.validationCode}`,
  ];

  const streamOps = [
    'BT',
    '/F1 14 Tf',
    '50 750 Td',
    '22 TL',
    ...lines.map((line, index) =>
      index === 0 ? `(${toPdfAscii(line)}) Tj` : `T* (${toPdfAscii(line)}) Tj`
    ),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamOps, 'utf8')} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

function issueSessionForUser(res: Response, user: StoredUser) {
  const token = createSignedAccessToken(user);
  const refresh = crypto.randomBytes(32).toString('hex');
  refreshTokens.set(refresh, user.id);
  setRefreshCookie(res, refresh);
  return {
    token,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    user: sanitizeUser(user),
  };
}

function hasStoredAdmin(): boolean {
  return Array.from(users.values()).some(
    (u) => u.role === 'Administrador' && u.passwordHash.length > 0
  );
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  const rawBackendUrl = (process.env.SGE_BACKEND_URL || 'http://localhost:5000').trim();
  const normalizedBackendUrl = rawBackendUrl
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
  const requireBackbone = process.env.SGE_REQUIRE_BACKBONE !== 'false';
  const disableBackboneProxy =
    process.env.SGE_USE_EMBEDDED_API === 'true' || rawBackendUrl.toLowerCase() === 'mock';

  let backboneAvailable: boolean | null = null;
  let lastProbeAt = 0;

  async function resolveBackendUrl(): Promise<string | null> {
    if (disableBackboneProxy || !normalizedBackendUrl) return null;
    if (requireBackbone) return normalizedBackendUrl;

    const now = Date.now();
    if (backboneAvailable !== null && now - lastProbeAt < 5000) {
      return backboneAvailable ? normalizedBackendUrl : null;
    }
    lastProbeAt = now;
    try {
      const probe = await fetch(`${normalizedBackendUrl}/health`, {
        signal: AbortSignal.timeout(250),
      });
      backboneAvailable = probe.ok || probe.status === 503;
    } catch {
      backboneAvailable = false;
    }
    return backboneAvailable ? normalizedBackendUrl : null;
  }

  async function proxyToBackbone(req: Request, res: Response, next: NextFunction): Promise<void> {
    const targetBase = await resolveBackendUrl();
    if (!targetBase) {
      next();
      return;
    }

    const targetUrl = `${targetBase}${req.originalUrl}`;
    const forwardHeaders: Record<string, string> = {};
    if (req.headers.authorization) forwardHeaders.authorization = req.headers.authorization;
    if (req.headers.cookie) forwardHeaders.cookie = req.headers.cookie;
    if (req.headers.accept) forwardHeaders.accept = req.headers.accept;
    if (req.headers['x-correlation-id']) {
      forwardHeaders['x-correlation-id'] = String(req.headers['x-correlation-id']);
    }

    const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
    let body: string | undefined;
    if (hasBody && req.body !== undefined && req.headers['content-length'] !== '0') {
      const isEmptyObject =
        typeof req.body === 'object' &&
        req.body !== null &&
        !Array.isArray(req.body) &&
        Object.keys(req.body).length === 0;
      if (!isEmptyObject || req.headers['content-type']?.includes('application/json')) {
        body = JSON.stringify(req.body);
        forwardHeaders['content-type'] = 'application/json';
      }
    }

    try {
      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers: forwardHeaders,
        body,
      });

      const setCookies =
        typeof upstream.headers.getSetCookie === 'function'
          ? upstream.headers.getSetCookie()
          : [];
      if (setCookies.length > 0) {
        res.setHeader('Set-Cookie', setCookies);
      }

      for (const headerName of [
        'content-type',
        'content-disposition',
        'x-total-count',
        'x-page',
        'x-page-size',
        'x-correlation-id',
        'cache-control',
      ]) {
        const val = upstream.headers.get(headerName);
        if (val) res.setHeader(headerName, val);
      }

      const buf = Buffer.from(await upstream.arrayBuffer());
      res.status(upstream.status).send(buf);
    } catch {
      if (requireBackbone) {
        fail(
          res,
          `Não foi possível conectar ao Sge-backbone em ${targetBase}. Verifique se a API .NET está em execução.`,
          502
        );
        return;
      }
      backboneAvailable = false;
      lastProbeAt = Date.now();
      next();
    }
  }

  app.use('/api', (req, res, next) => {
    void proxyToBackbone(req, res, next);
  });
  app.get('/health', (req, res, next) => {
    void proxyToBackbone(req, res, next);
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sge-ifce' });
  });

  const api = express.Router();

  // Auth routes
  api.get('/auth/admin-bootstrap-status', (_req, res) => {
    ok(res, {
      requiresSetup: !hasStoredAdmin(),
      hasPasscodeLogin: Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0),
    });
  });

  api.post('/auth/admin-bootstrap', (req, res) => {
    if (hasStoredAdmin()) {
      fail(res, 'O perfil Administrador já foi configurado.', 409);
      return;
    }

    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? '');

    if (!name || !email || password.length < 8) {
      fail(res, 'Informe nome, e-mail e uma senha com pelo menos 8 caracteres.', 400);
      return;
    }
    if (password !== confirmPassword) {
      fail(res, 'As senhas não coincidem.', 400);
      return;
    }

    const duplicate = Array.from(users.values()).find((u) => u.email.toLowerCase() === email);
    if (duplicate) {
      fail(res, 'Já existe uma conta cadastrada com este e-mail.', 409);
      return;
    }

    const adminUser: StoredUser = {
      id: `usr-admin-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'Administrador',
      siape: 'ADM-0001',
      isActive: true,
      emailConfirmed: true,
      createdAt: new Date().toISOString(),
    };

    users.set(adminUser.id, adminUser);
    recordAudit(adminUser, 'BOOTSTRAP_ADMIN', 'Sistema', `Administrador inicial configurado (${adminUser.email})`);
    ok(res, issueSessionForUser(res, adminUser), 'Administrador configurado com sucesso.', 201);
  });

  api.post('/auth/login', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const portalRole = String(req.body?.portalRole ?? '').trim();

    if (!email || !password) {
      fail(res, 'Informe e-mail e senha para entrar.', 400);
      return;
    }

    const envAdminPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (
      envAdminPasscode &&
      password === envAdminPasscode &&
      (portalRole === 'Administrador' || email.includes('admin'))
    ) {
      let adminUser = Array.from(users.values()).find(
        (u) => u.role === 'Administrador' && u.email.toLowerCase() === email
      );
      if (!adminUser) {
        adminUser = {
          id: `usr-admin-${crypto.randomUUID().slice(0, 8)}`,
          name: 'Administrador SGE-IFCE',
          email,
          passwordHash: '',
          role: 'Administrador',
          siape: 'ADM-ENV',
          isActive: true,
          emailConfirmed: true,
          createdAt: new Date().toISOString(),
        };
        users.set(adminUser.id, adminUser);
      }
      if (!adminUser.isActive) {
        fail(res, 'Esta conta está desativada. Contate a administração.', 403);
        return;
      }
      ok(res, issueSessionForUser(res, adminUser));
      return;
    }

    const found = Array.from(users.values()).find((u) => u.email.toLowerCase() === email);
    if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
      fail(res, 'E-mail ou senha incorretos.', 401);
      return;
    }

    if (!found.isActive) {
      fail(res, 'Esta conta foi desativada pelo administrador.', 403);
      return;
    }

    ok(res, issueSessionForUser(res, found));
  });

  api.post('/auth/refresh', (req, res) => {
    const cookies = parseCookies(req);
    const currentRefresh = cookies[REFRESH_COOKIE_NAME];
    if (!currentRefresh) {
      fail(res, 'Sessão não encontrada.', 401);
      return;
    }

    const userId = refreshTokens.get(currentRefresh);
    if (!userId) {
      clearRefreshCookie(res);
      fail(res, 'Sessão expirada.', 401);
      return;
    }

    const user = users.get(userId);
    if (!user || !user.isActive) {
      refreshTokens.delete(currentRefresh);
      clearRefreshCookie(res);
      fail(res, 'Conta inválida ou desativada.', 401);
      return;
    }

    refreshTokens.delete(currentRefresh);
    ok(res, issueSessionForUser(res, user));
  });

  api.post('/auth/logout', (req, res) => {
    const cookies = parseCookies(req);
    const currentRefresh = cookies[REFRESH_COOKIE_NAME];
    if (currentRefresh) {
      refreshTokens.delete(currentRefresh);
    }
    clearRefreshCookie(res);
    ok(res, null);
  });

  api.post('/auth/register/student', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const matricula = String(req.body?.matricula ?? '').trim();
    const password = String(req.body?.password ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? '');

    if (!name || !email || !matricula || !password) {
      fail(res, 'Preencha todos os campos obrigatórios.', 400);
      return;
    }
    if (password !== confirmPassword) {
      fail(res, 'As senhas não coincidem.', 400);
      return;
    }

    const duplicate = Array.from(users.values()).find((u) => u.email.toLowerCase() === email);
    if (duplicate) {
      fail(res, 'Já existe uma conta cadastrada com este e-mail.', 409);
      return;
    }

    const created: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'Aluno',
      matricula,
      isActive: true,
      emailConfirmed: true,
      createdAt: new Date().toISOString(),
    };
    users.set(created.id, created);
    ok(res, sanitizeUser(created), 'Cadastro realizado com sucesso.', 201);
  });

  api.post('/auth/register/teacher', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const siape = String(req.body?.siape ?? '').trim();
    const password = String(req.body?.password ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? '');

    if (!name || !email || !siape || !password) {
      fail(res, 'Preencha todos os campos obrigatórios.', 400);
      return;
    }
    if (password !== confirmPassword) {
      fail(res, 'As senhas não coincidem.', 400);
      return;
    }

    const duplicate = Array.from(users.values()).find((u) => u.email.toLowerCase() === email);
    if (duplicate) {
      fail(res, 'Já existe uma conta cadastrada com este e-mail.', 409);
      return;
    }

    const created: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'Professor',
      siape,
      isActive: true,
      emailConfirmed: true,
      createdAt: new Date().toISOString(),
    };
    users.set(created.id, created);
    ok(res, sanitizeUser(created), 'Cadastro docente realizado com sucesso.', 201);
  });

  api.get('/auth/profile', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    ok(res, sanitizeUser(currentUser));
  });

  api.post('/auth/forgot-password', (_req, res) => {
    ok(res, null, 'Instruções enviadas.');
  });

  api.post('/auth/reset-password', (req, res) => {
    const newPassword = String(req.body?.newPassword ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? '');
    if (!newPassword || newPassword !== confirmPassword) {
      fail(res, 'As senhas digitadas não coincidem.', 400);
      return;
    }
    ok(res, null, 'Senha atualizada com sucesso.');
  });

  // Events routes
  api.get('/events/dashboard/stats', requireAuth, requireMinRole('Professor'), (_req, res) => {
    const eventList = Array.from(events.values());
    const attendanceList = Array.from(attendances.values());
    const presentCount = attendanceList.filter((a) => a.status === 'presente').length;
    const confirmedAttendancePercentage =
      attendanceList.length > 0 ? Math.round((presentCount / attendanceList.length) * 100) : 85;
    const issuedCertificatesCount = Array.from(certificates.values()).filter(
      (c) => c.status === 'Valido'
    ).length;
    const pendingCertificatesCount = attendanceList.filter(
      (a) => a.status === 'presente' && !a.certificateIssued
    ).length;

    ok(res, {
      eventsUnderManagement: eventList.length,
      activeEventsCount: eventList.filter((e) => e.status === 'Aberto').length,
      totalEnrolledCount: eventList.reduce((acc, e) => acc + e.enrolledSlots, 0),
      todayNewEnrolledCount: 4,
      confirmedAttendancePercentage,
      issuedCertificatesCount,
      pendingCertificatesCount,
    });
  });

  api.get('/events', (req, res) => {
    const search = String(req.query.search ?? '').trim().toLowerCase();
    const category = String(req.query.category ?? '').trim().toLowerCase();
    const modality = String(req.query.modality ?? '').trim().toLowerCase();
    const status = String(req.query.status ?? '').trim().toLowerCase();

    let list = Array.from(events.values());
    if (search) {
      list = list.filter(
        (ev) =>
          ev.title.toLowerCase().includes(search) ||
          ev.description.toLowerCase().includes(search)
      );
    }
    if (category && category !== 'todos') {
      list = list.filter((ev) => ev.category.toLowerCase() === category);
    }
    if (modality) {
      list = list.filter((ev) => ev.modality.toLowerCase() === modality);
    }
    if (status) {
      list = list.filter((ev) => ev.status.toLowerCase() === status);
    }

    ok(res, list);
  });

  api.get('/events/:id', (req, res) => {
    const ev = events.get(req.params.id);
    if (!ev) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    ok(res, ev);
  });

  api.post('/events', requireAuth, requireMinRole('Professor'), (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const title = String(req.body?.title ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const category = String(req.body?.category ?? 'Palestra').trim();
    const modality = (req.body?.modality || 'Presencial') as StoredEvent['modality'];
    const startDate = String(req.body?.startDate ?? new Date().toISOString());
    const endDate = req.body?.endDate ? String(req.body.endDate) : undefined;
    const workload = String(req.body?.workload ?? '4 horas').trim();
    const location = String(req.body?.location ?? 'IFCE Campus Cedro').trim();
    const totalSlots = Number(req.body?.totalSlots ?? 50);

    if (!title || !description) {
      fail(res, 'Informe o título e a descrição do evento.', 400);
      return;
    }

    const id = String(events.size + 1 + Math.floor(Math.random() * 1000));
    const created: StoredEvent = {
      id,
      title,
      description,
      category,
      modality,
      startDate,
      endDate,
      dayMonth: req.body?.dayMonth ? String(req.body.dayMonth).toUpperCase() : undefined,
      workload,
      location,
      totalSlots: Number.isFinite(totalSlots) && totalSlots > 0 ? totalSlots : 50,
      enrolledSlots: 0,
      status: 'Aberto',
      organizerId: currentUser.id,
      organizerName: currentUser.name,
      organizerEmail: currentUser.email,
      activities: Array.isArray(req.body?.activities)
        ? req.body.activities.map((a: StoredActivity, idx: number) => ({
            id: `act-${id}-${idx + 1}`,
            title: a.title,
            time: a.time,
            speaker: a.speaker,
            location: a.location,
          }))
        : [],
    };

    events.set(created.id, created);
    ok(res, created, 'Evento criado com sucesso.', 201);
  });

  api.put('/events/:id', requireAuth, requireMinRole('Professor'), (req, res) => {
    const existing = events.get(req.params.id);
    if (!existing) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    const updated: StoredEvent = {
      ...existing,
      ...req.body,
      id: existing.id,
    };
    events.set(existing.id, updated);
    ok(res, updated);
  });

  api.delete('/events/:id', requireAuth, requireMinRole('Professor'), (req, res) => {
    if (!events.has(req.params.id)) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    events.delete(req.params.id);
    ok(res, null);
  });

  // QR Code routes
  api.get('/events/:eventId/qrcode', requireAuth, requireMinRole('Professor'), (req, res) => {
    const eventId = req.params.eventId;
    if (!events.has(eventId)) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    const existing = qrCodes.get(eventId);
    if (!existing) {
      fail(res, 'Nenhum QR Code ativo para este evento.', 404);
      return;
    }
    ok(res, existing);
  });

  api.post('/events/:eventId/qrcode', requireAuth, requireMinRole('Professor'), (req, res) => {
    const eventId = req.params.eventId;
    const ev = events.get(eventId);
    if (!ev) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }

    const existing = qrCodes.get(eventId);
    if (existing && !req.body?.forceGenerate) {
      ok(res, existing);
      return;
    }

    const created: StoredQrCode = {
      eventId: ev.id,
      eventTitle: ev.title,
      token: `ifce-cedro-evt${ev.id}-${crypto.randomBytes(6).toString('hex')}`,
      generatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      isActive: true,
    };
    qrCodes.set(eventId, created);
    ok(res, created);
  });

  // Registrations routes
  api.post('/registrations', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const eventId = String(req.body?.eventId ?? '');
    const ev = events.get(eventId);

    if (!ev) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }

    const already = Array.from(registrations.values()).find(
      (r) => r.userId === currentUser.id && r.eventId === eventId && r.status !== 'cancelado'
    );
    if (already) {
      fail(res, 'Você já está inscrito neste evento.', 409);
      return;
    }

    if (ev.enrolledSlots >= ev.totalSlots || ev.status !== 'Aberto') {
      fail(res, 'Não há vagas disponíveis para este evento.', 400);
      return;
    }

    ev.enrolledSlots += 1;
    if (ev.enrolledSlots >= ev.totalSlots) {
      ev.status = 'Esgotado';
    }

    const regId = `reg-${crypto.randomUUID().slice(0, 8)}`;
    const ticketCode = `IFCE-2026-${String(registrations.size + 1).padStart(4, '0')}`;
    const reg: StoredRegistration = {
      id: regId,
      userId: currentUser.id,
      eventId: ev.id,
      eventTitle: ev.title,
      date: formatDatePtBr(ev.startDate),
      status: 'confirmado',
      ticketCode,
    };
    registrations.set(reg.id, reg);

    const att: StoredAttendance = {
      id: `att-${crypto.randomUUID().slice(0, 8)}`,
      eventId: ev.id,
      userId: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      matricula: currentUser.matricula || currentUser.siape || '---',
      status: 'pendente',
      certificateIssued: false,
    };
    attendances.set(att.id, att);

    ok(res, reg, 'Inscrição confirmada.', 201);
  });

  api.get('/registrations/my', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const myRegs = Array.from(registrations.values()).filter((r) => r.userId === currentUser.id);
    ok(res, myRegs);
  });

  api.get('/registrations/:id/ticket', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const reg = registrations.get(req.params.id);
    if (!reg || (reg.userId !== currentUser.id && currentUser.role !== 'Administrador')) {
      fail(res, 'Inscrição não encontrada.', 404);
      return;
    }
    const ev = events.get(reg.eventId);

    ok(res, {
      id: reg.id,
      organizer: 'IFCE - Campus Cedro',
      year: '2026',
      eventTitle: reg.eventTitle,
      eventDescription: ev?.description,
      date: reg.date,
      time: ev ? `${formatTimePtBr(ev.startDate)}${ev.endDate ? ` às ${formatTimePtBr(ev.endDate)}` : ''}` : '08:00',
      location: ev?.location ?? 'Auditório Principal - Campus Cedro',
      statusLabel: reg.status === 'confirmado' ? 'Confirmado' : reg.status,
      ticketNumber: reg.ticketCode,
      participantName: currentUser.name,
      participantMatricula: currentUser.matricula || currentUser.siape || '---',
    });
  });

  api.patch('/registrations/:id/cancel', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const reg = registrations.get(req.params.id);
    if (!reg || (reg.userId !== currentUser.id && currentUser.role !== 'Administrador')) {
      fail(res, 'Inscrição não encontrada.', 404);
      return;
    }

    if (reg.status !== 'cancelado') {
      reg.status = 'cancelado';
      const ev = events.get(reg.eventId);
      if (ev && ev.enrolledSlots > 0) {
        ev.enrolledSlots -= 1;
        if (ev.status === 'Esgotado') ev.status = 'Aberto';
      }
      for (const [attId, att] of attendances.entries()) {
        if (att.eventId === reg.eventId && att.userId === reg.userId) {
          attendances.delete(attId);
        }
      }
    }

    ok(res, reg);
  });

  // Attendance routes
  api.get('/attendance/event/:eventId', requireAuth, requireMinRole('Professor'), (req, res) => {
    const list = Array.from(attendances.values()).filter((a) => a.eventId === req.params.eventId);
    ok(res, list);
  });

  api.patch('/attendance/:id', requireAuth, requireMinRole('Professor'), (req, res) => {
    const att = attendances.get(req.params.id);
    if (!att) {
      fail(res, 'Registro de presença não encontrado.', 404);
      return;
    }
    const status = req.body?.status as StoredAttendance['status'];
    if (status && ['presente', 'ausente', 'pendente'].includes(status)) {
      att.status = status;
    }
    ok(res, att);
  });

  api.post('/attendance/bulk', requireAuth, requireMinRole('Professor'), (req, res) => {
    const items = Array.isArray(req.body?.attendances) ? req.body.attendances : [];
    for (const item of items) {
      const att = attendances.get(String(item.id));
      if (att && ['presente', 'ausente', 'pendente'].includes(item.status)) {
        att.status = item.status;
      }
    }
    ok(res, null, 'Presenças atualizadas.');
  });

  api.post('/attendance/check-in', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const token = String(req.body?.token ?? '').trim();
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();

    if (!token) {
      fail(res, 'Token do QR Code não informado.', 400);
      return;
    }

    const qr = Array.from(qrCodes.values()).find((q) => q.token === token && q.isActive);
    if (!qr) {
      fail(res, 'QR Code inválido ou expirado.', 404);
      return;
    }

    if (
      name.toLowerCase() !== currentUser.name.toLowerCase() ||
      email !== currentUser.email.toLowerCase()
    ) {
      fail(res, 'Os dados informados devem corresponder aos da conta autenticada.', 400);
      return;
    }

    const reg = Array.from(registrations.values()).find(
      (r) => r.userId === currentUser.id && r.eventId === qr.eventId && r.status === 'confirmado'
    );
    if (!reg) {
      fail(res, 'Você não possui inscrição confirmada neste evento.', 403);
      return;
    }

    let att = Array.from(attendances.values()).find(
      (a) => a.eventId === qr.eventId && a.userId === currentUser.id
    );
    const alreadyRegistered = att?.status === 'presente';

    if (!att) {
      att = {
        id: `att-${crypto.randomUUID().slice(0, 8)}`,
        eventId: qr.eventId,
        userId: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        matricula: currentUser.matricula || '---',
        status: 'presente',
        certificateIssued: false,
      };
      attendances.set(att.id, att);
    } else {
      att.status = 'presente';
    }

    ok(res, {
      eventId: qr.eventId,
      eventTitle: qr.eventTitle,
      status: 'presente',
      checkedInAt: new Date().toISOString(),
      alreadyRegistered,
    });
  });

  // Certificates routes
  api.get('/certificates/my', requireAuth, (req, res) => {
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    const myCerts = Array.from(certificates.values()).filter(
      (c) => c.userId === currentUser.id && c.status === 'Valido'
    );
    ok(res, myCerts);
  });

  api.get('/certificates/validate/:code', (req, res) => {
    const code = decodeURIComponent(req.params.code).trim().toUpperCase();
    const cert = Array.from(certificates.values()).find(
      (c) => c.validationCode.toUpperCase() === code
    );
    if (!cert || cert.status === 'Revogado') {
      fail(res, 'Código de validação não localizado ou revogado.', 404);
      return;
    }
    ok(res, {
      valid: true,
      validationCode: cert.validationCode,
      participantName: cert.participantName,
      eventTitle: cert.eventTitle,
      workload: cert.workload,
      issueDate: cert.issueDate,
      institution: 'Instituto Federal do Ceará (IFCE) - Campus Cedro',
    });
  });

  api.post('/certificates/issue', requireAuth, requireMinRole('Professor'), (req, res) => {
    const eventId = String(req.body?.eventId ?? '');
    const attendanceIds: string[] | undefined = Array.isArray(req.body?.attendanceIds)
      ? req.body.attendanceIds
      : undefined;

    const ev = events.get(eventId);
    if (!ev) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }

    const targets = Array.from(attendances.values()).filter((a) => {
      if (a.eventId !== eventId) return false;
      if (a.status !== 'presente' || a.certificateIssued) return false;
      if (attendanceIds && !attendanceIds.includes(a.id)) return false;
      return true;
    });

    const issuedCodes: string[] = [];
    for (const att of targets) {
      const code = `IFCE-CED-2026-CERT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const cert: StoredCertificate = {
        id: `cert-${crypto.randomUUID().slice(0, 8)}`,
        userId: att.userId,
        eventId: ev.id,
        eventTitle: ev.title,
        issueDate: formatDatePtBr(new Date().toISOString()),
        workload: ev.workload,
        validationCode: code,
        participantName: att.name,
        participantEmail: att.email,
        status: 'Valido',
      };
      certificates.set(cert.id, cert);
      att.certificateIssued = true;
      issuedCodes.push(code);
    }

    ok(res, {
      totalIssued: issuedCodes.length,
      issuedCodes,
    });
  });

  api.get('/certificates/:id/download', requireAuth, (req, res) => {
    const cert = certificates.get(decodeURIComponent(req.params.id));
    if (!cert) {
      res.status(404).json({ success: false, message: 'Certificado não encontrado.' });
      return;
    }

    const pdfBuffer = buildMinimalCertificatePdf(cert);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificado-${cert.id}.pdf"`);
    res.send(pdfBuffer);
  });

  // Admin routes (/api/admin/*) — Strictly Administrador
  const admin = express.Router();
  admin.use(requireAuth, requireMinRole('Administrador'));

  admin.get('/metricas', (_req, res) => {
    const allUsers = Array.from(users.values());
    const allEvents = Array.from(events.values());
    const allCerts = Array.from(certificates.values());

    ok(res, {
      totalUsers: allUsers.length,
      usersByRole: {
        Aluno: allUsers.filter((u) => u.role === 'Aluno').length,
        Professor: allUsers.filter((u) => u.role === 'Professor').length,
        Administrador: allUsers.filter((u) => u.role === 'Administrador').length,
      },
      activeUsers: allUsers.filter((u) => u.isActive).length,
      inactiveUsers: allUsers.filter((u) => !u.isActive).length,
      totalEvents: allEvents.length,
      activeEvents: allEvents.filter((e) => e.status === 'Aberto').length,
      totalRegistrations: Array.from(registrations.values()).filter((r) => r.status !== 'cancelado').length,
      issuedCertificates: allCerts.filter((c) => c.status === 'Valido').length,
      revokedCertificates: allCerts.filter((c) => c.status === 'Revogado').length,
    });
  });

  admin.get('/usuarios', (req, res) => {
    const search = String(req.query.search ?? '').trim().toLowerCase();
    const roleFilter = String(req.query.role ?? 'Todos').trim();
    const statusFilter = String(req.query.status ?? 'Todos').trim();
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.max(1, Math.min(50, Number(req.query.pageSize ?? 10)));

    let list = Array.from(users.values());
    if (search) {
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          (u.matricula && u.matricula.toLowerCase().includes(search)) ||
          (u.siape && u.siape.toLowerCase().includes(search))
      );
    }
    if (roleFilter !== 'Todos') {
      list = list.filter((u) => u.role === roleFilter);
    }
    if (statusFilter === 'Ativo') {
      list = list.filter((u) => u.isActive);
    } else if (statusFilter === 'Inativo') {
      list = list.filter((u) => !u.isActive);
    }

    const total = list.length;
    const start = (page - 1) * pageSize;
    const items = list.slice(start, start + pageSize).map((u) => ({
      ...sanitizeUser(u),
      registrationsCount: Array.from(registrations.values()).filter((r) => r.userId === u.id && r.status !== 'cancelado').length,
      certificatesCount: Array.from(certificates.values()).filter((c) => c.userId === u.id && c.status === 'Valido').length,
    }));

    ok(res, { items, total, page, pageSize });
  });

  admin.get('/usuarios/:id', (req, res) => {
    const target = users.get(req.params.id);
    if (!target) {
      fail(res, 'Usuário não encontrado.', 404);
      return;
    }
    ok(res, {
      ...sanitizeUser(target),
      registrationsCount: Array.from(registrations.values()).filter((r) => r.userId === target.id && r.status !== 'cancelado').length,
      certificatesCount: Array.from(certificates.values()).filter((c) => c.userId === target.id && c.status === 'Valido').length,
    });
  });

  admin.patch('/usuarios/:id/papel', (req, res) => {
    const currentUser = getReqUser(req);
    const target = users.get(req.params.id);
    const nextRole = req.body?.role as CanonicalRole;

    if (!target) {
      fail(res, 'Usuário não encontrado.', 404);
      return;
    }
    if (!['Aluno', 'Professor', 'Administrador'].includes(nextRole)) {
      fail(res, 'Papel inválido.', 400);
      return;
    }
    if (target.id === currentUser.id && nextRole !== 'Administrador') {
      fail(res, 'Você não pode remover o próprio acesso de Administrador.', 409);
      return;
    }

    const previousRole = target.role;
    target.role = nextRole;
    recordAudit(currentUser, 'ALTERAR_PAPEL', 'Usuario', `${target.name} (${previousRole} -> ${nextRole})`);
    ok(res, sanitizeUser(target), 'Papel atualizado com sucesso.');
  });

  admin.patch('/usuarios/:id/status', (req, res) => {
    const currentUser = getReqUser(req);
    const target = users.get(req.params.id);
    const isActive = Boolean(req.body?.isActive);

    if (!target) {
      fail(res, 'Usuário não encontrado.', 404);
      return;
    }
    if (target.id === currentUser.id && !isActive) {
      fail(res, 'Você não pode desativar sua própria conta de Administrador.', 409);
      return;
    }

    target.isActive = isActive;
    recordAudit(currentUser, isActive ? 'ATIVAR_CONTA' : 'DESATIVAR_CONTA', 'Usuario', target.name);
    ok(res, sanitizeUser(target), isActive ? 'Conta ativada.' : 'Conta desativada.');
  });

  admin.post('/usuarios/:id/reenviar-confirmacao', (req, res) => {
    const currentUser = getReqUser(req);
    const target = users.get(req.params.id);
    if (!target) {
      fail(res, 'Usuário não encontrado.', 404);
      return;
    }
    recordAudit(currentUser, 'REENVIAR_CONFIRMACAO_EMAIL', 'Usuario', target.email);
    ok(res, { sentTo: target.email, sentAt: new Date().toISOString() }, 'E-mail de confirmação reenviado.');
  });

  admin.get('/eventos', (req, res) => {
    const search = String(req.query.search ?? '').trim().toLowerCase();
    const statusFilter = String(req.query.status ?? 'Todos').trim();

    let list = Array.from(events.values());
    if (search) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(search) ||
          e.location.toLowerCase().includes(search) ||
          (e.organizerName && e.organizerName.toLowerCase().includes(search))
      );
    }
    if (statusFilter !== 'Todos') {
      list = list.filter((e) => e.status === statusFilter);
    }
    ok(res, list);
  });

  admin.put('/eventos/:id', (req, res) => {
    const currentUser = getReqUser(req);
    const existing = events.get(req.params.id);
    if (!existing) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    const updated: StoredEvent = {
      ...existing,
      ...req.body,
      id: existing.id,
    };
    events.set(existing.id, updated);
    recordAudit(currentUser, 'EDITAR_EVENTO', 'Evento', updated.title);
    ok(res, updated);
  });

  admin.patch('/eventos/:id/cancelar', (req, res) => {
    const currentUser = getReqUser(req);
    const existing = events.get(req.params.id);
    if (!existing) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    existing.status = 'Cancelado';
    recordAudit(currentUser, 'CANCELAR_EVENTO', 'Evento', existing.title);
    ok(res, existing);
  });

  admin.delete('/eventos/:id', (req, res) => {
    const currentUser = getReqUser(req);
    const existing = events.get(req.params.id);
    if (!existing) {
      fail(res, 'Evento não encontrado.', 404);
      return;
    }
    events.delete(req.params.id);
    recordAudit(currentUser, 'EXCLUIR_EVENTO', 'Evento', existing.title);
    ok(res, null);
  });

  admin.get('/certificados', (req, res) => {
    const search = String(req.query.search ?? '').trim().toLowerCase();
    const statusFilter = String(req.query.status ?? 'Todos').trim();

    let list = Array.from(certificates.values());
    if (search) {
      list = list.filter(
        (c) =>
          c.validationCode.toLowerCase().includes(search) ||
          c.participantName.toLowerCase().includes(search) ||
          c.eventTitle.toLowerCase().includes(search)
      );
    }
    if (statusFilter !== 'Todos') {
      list = list.filter((c) => c.status === statusFilter);
    }
    ok(res, list);
  });

  admin.patch('/certificados/:id/revogar', (req, res) => {
    const currentUser = getReqUser(req);
    const cert = certificates.get(req.params.id);
    if (!cert) {
      fail(res, 'Certificado não encontrado.', 404);
      return;
    }
    cert.status = 'Revogado';
    recordAudit(currentUser, 'REVOGAR_CERTIFICADO', 'Certificado', `${cert.validationCode} (${cert.participantName})`);
    ok(res, cert);
  });

  admin.post('/certificados/:id/reemitir', (req, res) => {
    const currentUser = getReqUser(req);
    const cert = certificates.get(req.params.id);
    if (!cert) {
      fail(res, 'Certificado não encontrado.', 404);
      return;
    }
    cert.status = 'Valido';
    cert.validationCode = `IFCE-CED-2026-CERT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    cert.issueDate = formatDatePtBr(new Date().toISOString());
    recordAudit(currentUser, 'REEMITIR_CERTIFICADO', 'Certificado', `${cert.validationCode} (${cert.participantName})`);
    ok(res, cert);
  });

  admin.get('/auditoria', (req, res) => {
    const limit = Math.max(1, Math.min(100, Number(req.query.limit ?? 50)));
    ok(res, auditLogs.slice(0, limit));
  });

  api.use('/admin', admin);
  app.use('/api', api);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: __dirname,
      configFile: path.resolve(__dirname, 'vite.config.ts'),
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`[SGE-IFCE] Server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

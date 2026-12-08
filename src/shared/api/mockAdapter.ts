import { formatIsoToDatePtBr, formatIsoToTimePtBr } from '../utils/formatters';
import type { User, UserRole } from '../types/common';

interface MockUser extends User {
  password: string;
}

interface MockEvent {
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
  meetingUrl?: string;
  totalSlots: number;
  enrolledSlots: number;
  status: 'Aberto' | 'Esgotado' | 'Encerrado' | 'Cancelado';
  organizerId?: string;
  organizerName?: string;
  organizerEmail?: string;
  activities: Array<{
    id: string;
    title: string;
    description?: string;
    type?: string;
    time: string;
    startDate?: string;
    endDate?: string;
    speaker?: string;
    location?: string;
    availableSlots?: number;
    order: number;
  }>;
}

interface MockRegistration {
  id: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  date: string;
  status: 'confirmado' | 'pendente' | 'cancelado';
  ticketCode: string;
  meetingUrl?: string;
}

interface MockAttendance {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  email: string;
  matricula: string;
  status: 'presente' | 'ausente' | 'pendente';
  registrationStatus: 'confirmado' | 'pendente';
  checkInAt?: string | null;
  certificateIssued: boolean;
}

interface MockCertificate {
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

interface MockQrCode {
  eventId: string;
  eventTitle: string;
  token: string;
  generatedAt: string;
  expiresAt: string;
  isActive: boolean;
}

interface MockAuditEntry {
  id: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetLabel: string;
  createdAt: string;
}

const mockUsers = new Map<string, MockUser>([
  [
    'usr-student-1',
    {
      id: 'usr-student-1',
      name: 'Maria Clara Oliveira',
      email: 'maria.clara@aluno.ifce.edu.br',
      password: '',
      role: 'Aluno',
      matricula: '202410450012',
      isActive: true,
      emailConfirmed: true,
      createdAt: '2026-08-12T10:00:00.000Z',
    },
  ],
  [
    'usr-teacher-1',
    {
      id: 'usr-teacher-1',
      name: 'Prof. Dr. Carlos Eduardo Lima',
      email: 'carlos.lima@ifce.edu.br',
      password: '',
      role: 'Professor',
      siape: '1842910',
      isActive: true,
      emailConfirmed: true,
      createdAt: '2026-07-01T09:00:00.000Z',
    },
  ],
]);

const mockEvents = new Map<string, MockEvent>([
  [
    '1',
    {
      id: '1',
      title: 'Semana de Tecnologia e Inovação do IFCE Cedro',
      description: 'Palestras, oficinas práticas e mostra de projetos de pesquisa e extensão.',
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
      organizerId: 'usr-teacher-1',
      organizerName: 'Prof. Dr. Carlos Eduardo Lima',
      organizerEmail: 'carlos.lima@ifce.edu.br',
      activities: [
        {
          id: 'act-1',
          title: 'Abertura: Inteligência Artificial na Educação Pública',
          time: '08:30 - 10:00',
          speaker: 'Prof. Dr. Carlos Eduardo Lima',
          location: 'Auditório Principal',
          order: 1,
        },
      ],
    },
  ],
  [
    '2',
    {
      id: '2',
      title: 'Minicurso de Automação Industrial e IoT',
      description: 'Monitoramento de sensores com ESP32 e protocolos MQTT.',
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
      organizerId: 'usr-teacher-1',
      organizerName: 'Prof. Dr. Carlos Eduardo Lima',
      organizerEmail: 'carlos.lima@ifce.edu.br',
      activities: [],
    },
  ],
]);

const mockRegistrations = new Map<string, MockRegistration>();

function countRegistrations(eventId: string, status?: MockRegistration['status']): number {
  return Array.from(mockRegistrations.values()).filter((registration) =>
    registration.eventId === eventId && (status ? registration.status === status : registration.status !== 'cancelado')
  ).length;
}

function syncMockEventOccupancy(eventId: string): number {
  const event = mockEvents.get(eventId);
  if (!event) return 0;
  event.enrolledSlots = countRegistrations(eventId, 'confirmado');
  return event.enrolledSlots;
}

function seedMockRegistrations(): void {
  for (const event of mockEvents.values()) {
    const confirmedCount = event.enrolledSlots;
    for (let index = 0; index < confirmedCount; index += 1) {
      const id = `seed-${event.id}-confirmed-${index + 1}`;
      mockRegistrations.set(id, {
        id,
        userId: index === 0 && event.id === '1' ? 'usr-student-1' : `mock-participant-${event.id}-${index + 1}`,
        eventId: event.id,
        eventTitle: event.title,
        date: formatIsoToDatePtBr(event.startDate),
        status: 'confirmado',
        ticketCode: `IFCE-SEED-${event.id}-${index + 1}`,
      });
    }
    const pendingId = `seed-${event.id}-pending`;
    mockRegistrations.set(pendingId, {
      id: pendingId,
      userId: `mock-pending-${event.id}`,
      eventId: event.id,
      eventTitle: event.title,
      date: formatIsoToDatePtBr(event.startDate),
      status: 'pendente',
      ticketCode: `IFCE-SEED-P-${event.id}`,
    });
    const cancelledId = `seed-${event.id}-cancelled`;
    mockRegistrations.set(cancelledId, {
      id: cancelledId,
      userId: `mock-cancelled-${event.id}`,
      eventId: event.id,
      eventTitle: event.title,
      date: formatIsoToDatePtBr(event.startDate),
      status: 'cancelado',
      ticketCode: `IFCE-SEED-C-${event.id}`,
    });
    syncMockEventOccupancy(event.id);
  }
}

const mockAttendances = new Map<string, MockAttendance>([
  [
    'att-1',
    {
      id: 'att-1',
      eventId: '1',
      userId: 'usr-student-1',
      name: 'Maria Clara Oliveira',
      email: 'maria.clara@aluno.ifce.edu.br',
      matricula: '202410450012',
      status: 'presente',
      registrationStatus: 'confirmado',
      checkInAt: '2026-10-20T09:12:00.000Z',
      certificateIssued: true,
    },
  ],
]);
seedMockRegistrations();
const mockCertificates = new Map<string, MockCertificate>([
  [
    'cert-1',
    {
      id: 'cert-1',
      userId: 'usr-student-1',
      eventId: '1',
      eventTitle: 'Semana de Tecnologia e Inovação do IFCE Cedro',
      issueDate: '23/10/2026',
      workload: '20 horas',
      validationCode: 'IFCE-CED-2026-CERT-8F4A92',
      participantName: 'Maria Clara Oliveira',
      participantEmail: 'maria.clara@aluno.ifce.edu.br',
      status: 'Valido',
    },
  ],
]);
const mockQrCodes = new Map<string, MockQrCode>();
const mockAuditLogs: MockAuditEntry[] = [];
let currentMockUserId: string | null = null;

function getMockCurrentUser(): MockUser | null {
  return currentMockUserId ? mockUsers.get(currentMockUserId) ?? null : null;
}

function toPublicUser(user: MockUser): User {
  const { password: _pw, ...rest } = user;
  return rest;
}

function logMockAudit(actor: MockUser, action: string, targetType: string, targetLabel: string): void {
  mockAuditLogs.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorName: actor.name,
    actorEmail: actor.email,
    action,
    targetType,
    targetLabel,
    createdAt: new Date().toISOString(),
  });
}

function mockError(status: number, message: string): never {
  const err = new Error(message) as Error & { statusCode: number; errors: string[] };
  err.statusCode = status;
  err.errors = [message];
  throw err;
}

export async function handleMockRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const [pathOnly, queryStr] = endpoint.split('?');
  const query = new URLSearchParams(queryStr || '');
  const body = options.body && typeof options.body === 'string' ? JSON.parse(options.body) : {};

  await new Promise((r) => setTimeout(r, 120));

  // Auth
  if (pathOnly === '/auth/admin-bootstrap-status' && method === 'GET') {
    const hasAdmin = Array.from(mockUsers.values()).some((u) => u.role === 'Administrador');
    return { requiresSetup: !hasAdmin } as T;
  }

  if (pathOnly === '/auth/admin-bootstrap' && method === 'POST') {
    const hasAdmin = Array.from(mockUsers.values()).some((u) => u.role === 'Administrador');
    if (hasAdmin) mockError(409, 'Administrador já configurado.');
    const admin: MockUser = {
      id: `usr-admin-${Date.now()}`,
      name: String(body.name || 'Administrador').trim(),
      email: String(body.email || '').trim().toLowerCase(),
      password: String(body.password || ''),
      role: 'Administrador',
      isRootAdministrator: true,
      siape: 'ADM-MOCK',
      isActive: true,
      emailConfirmed: true,
      createdAt: new Date().toISOString(),
    };
    mockUsers.set(admin.id, admin);
    currentMockUserId = admin.id;
    logMockAudit(admin, 'BOOTSTRAP_ADMIN', 'Sistema', admin.email);
    return { token: `mock-${admin.id}`, expiresAt: new Date(Date.now() + 3600_000).toISOString(), user: toPublicUser(admin) } as T;
  }

  if (pathOnly === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = Array.from(mockUsers.values()).find((u) => u.email.toLowerCase() === email);
    if (!user || !user.password || user.password !== password) {
      mockError(401, 'E-mail ou senha incorretos.');
    }
    if (user.isActive === false) mockError(403, 'Conta desativada pelo administrador.');
    currentMockUserId = user.id;
    return { token: `mock-${user.id}`, expiresAt: new Date(Date.now() + 3600_000).toISOString(), user: toPublicUser(user) } as T;
  }

  if (pathOnly === '/auth/refresh' && method === 'POST') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Sessão não encontrada.');
    return { token: `mock-${user.id}`, expiresAt: new Date(Date.now() + 3600_000).toISOString(), user: toPublicUser(user) } as T;
  }

  if (pathOnly === '/auth/logout' && method === 'POST') {
    currentMockUserId = null;
    return null as T;
  }

  if ((pathOnly === '/auth/register/student' || pathOnly === '/auth/register/teacher') && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (Array.from(mockUsers.values()).some((u) => u.email.toLowerCase() === email)) {
      mockError(409, 'Já existe uma conta com este e-mail.');
    }
    const role: UserRole = pathOnly.endsWith('teacher') ? 'Professor' : 'Aluno';
    const siape = String(body.siape || '').trim();
    if (role === 'Professor' && (siape.length < 4 || siape.length > 40)) mockError(400, 'Informe um SIAPE válido.');
    if (role === 'Professor' && Array.from(mockUsers.values()).some((u) => u.siape === siape)) mockError(409, 'Já existe uma conta cadastrada com este SIAPE.');
    const user: MockUser = {
      id: `usr-${Date.now()}`,
      name: String(body.name || '').trim(),
      email,
      password: String(body.password || ''),
      role,
      matricula: role === 'Aluno' && String(body.matricula || '').trim() ? String(body.matricula).trim() : undefined,
      siape: role === 'Professor' ? siape : undefined,
      isActive: true,
      emailConfirmed: true,
      createdAt: new Date().toISOString(),
    };
    mockUsers.set(user.id, user);
    return toPublicUser(user) as T;
  }

  if (pathOnly === '/auth/confirm-email' && method === 'POST') {
    return { email: '', role: 'Aluno' } as T;
  }

  if (pathOnly === '/auth/confirmation-email' && method === 'POST') {
    return null as T;
  }

  if (pathOnly === '/auth/profile' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Não autenticado.');
    return toPublicUser(user) as T;
  }

  if (pathOnly === '/auth/forgot-password' || pathOnly === '/auth/reset-password') {
    return null as T;
  }

  // Events
  if (pathOnly === '/events/dashboard/stats' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user || user.role === 'Aluno') mockError(403, 'Acesso restrito a professores e administradores.');
    let list = Array.from(mockEvents.values());
    if (user.role === 'Professor') {
      list = list.filter((event) => event.organizerId === user.id);
    }
    return {
      eventsUnderManagement: list.length,
      activeEventsCount: list.filter((e) => e.status === 'Aberto').length,
      totalEnrolledCount: list.reduce((acc, e) => acc + countRegistrations(e.id), 0),
      occupiedSlots: list.filter((e) => e.status !== 'Cancelado').reduce((sum, e) => sum + syncMockEventOccupancy(e.id), 0),
      confirmedParticipants: list.reduce((sum, e) => sum + countRegistrations(e.id, 'confirmado'), 0),
      pendingRegistrations: list.reduce((sum, e) => sum + countRegistrations(e.id, 'pendente'), 0),
      todayNewEnrolledCount: 3,
      confirmedAttendancePercentage: 88,
      issuedCertificatesCount: mockCertificates.size,
      pendingCertificatesCount: 1,
    } as T;
  }

  if (pathOnly === '/events/managed' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user || user.role === 'Aluno') mockError(403, 'Acesso restrito a professores e administradores.');
    const list = user.role === 'Administrador'
      ? Array.from(mockEvents.values())
      : Array.from(mockEvents.values()).filter((event) => event.organizerId === user.id);
    return list as T;
  }

  if (pathOnly === '/events/dashboard/performance' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user || user.role === 'Aluno') mockError(403, 'Acesso restrito a professores e administradores.');

    let events = Array.from(mockEvents.values());
    if (user.role === 'Professor') {
      events = events.filter((event) => event.organizerId === user.id);
    } else {
      const organizerId = query.get('organizerId');
      if (organizerId) events = events.filter((event) => event.organizerId === organizerId);
    }

    const category = query.get('category');
    if (category && category !== 'Todos') events = events.filter((event) => event.category === category);
    const status = query.get('status');
    if (status && status !== 'Todos') events = events.filter((event) => event.status === status);
    const eventId = query.get('eventId');
    if (eventId) events = events.filter((event) => event.id === eventId);

    const activeRegistrations = Array.from(mockRegistrations.values()).filter((registration) =>
      registration.status !== 'cancelado' && events.some((event) => event.id === registration.eventId)
    );
    const eventMetrics = events.map((event) => {
      const registrations = activeRegistrations.filter((registration) => registration.eventId === event.id);
      const confirmed = registrations.filter((registration) => registration.status === 'confirmado');
      const confirmedUserIds = new Set(confirmed.map((registration) => registration.userId));
      const attendanceCount = Array.from(mockAttendances.values()).filter((attendance) =>
        attendance.eventId === event.id && attendance.status === 'presente' && confirmedUserIds.has(attendance.userId)
      ).length;
      const attendanceRate = confirmed.length ? Math.round(attendanceCount * 1000 / confirmed.length) / 10 : 0;
      const occupancyRate = event.status !== 'Cancelado' && event.totalSlots
        ? Math.round(confirmed.length * 1000 / event.totalSlots) / 10
        : 0;
      return {
        id: event.id,
        title: event.title,
        organizerName: event.organizerName || 'Não informado',
        category: event.category,
        status: event.status,
        startDate: event.startDate,
        location: event.location,
        totalSlots: event.totalSlots,
        registrations: registrations.length,
        confirmedParticipants: confirmed.length,
        pendingRegistrations: registrations.filter((registration) => registration.status === 'pendente').length,
        attendanceCount,
        attendanceRate,
        occupancyRate,
      };
    });

    const operationalEventIds = new Set(events.filter((event) => event.status !== 'Cancelado').map((event) => event.id));
    const operationalMetrics = eventMetrics.filter((event) => event.status !== 'Cancelado');
    const operationalRegistrations = activeRegistrations.filter((registration) => operationalEventIds.has(registration.eventId));
    const confirmedParticipants = operationalMetrics.reduce((sum, event) => sum + event.confirmedParticipants, 0);
    const pendingRegistrations = operationalMetrics.reduce((sum, event) => sum + event.pendingRegistrations, 0);
    const attendanceCount = operationalMetrics.reduce((sum, event) => sum + event.attendanceCount, 0);
    const totalCapacity = events.filter((event) => event.status !== 'Cancelado').reduce((sum, event) => sum + event.totalSlots, 0);
    const trendMap = new Map<string, { period: string; registrations: number; confirmedParticipants: number; pendingRegistrations: number; attendanceCount: number }>();
    for (const registration of operationalRegistrations) {
      const eventDate = events.find((event) => event.id === registration.eventId)?.startDate ?? registration.date;
      const month = new Date(eventDate).toISOString().slice(0, 7);
      const current = trendMap.get(month) ?? { period: month, registrations: 0, confirmedParticipants: 0, pendingRegistrations: 0, attendanceCount: 0 };
      current.registrations += 1;
      if (registration.status === 'confirmado') current.confirmedParticipants += 1;
      if (registration.status === 'pendente') current.pendingRegistrations += 1;
      trendMap.set(month, current);
    }

    const categories = Array.from(new Set(eventMetrics.map((event) => event.category))).map((name) => ({
      name,
      count: eventMetrics.filter((event) => event.category === name).length,
    }));
    const locations = Array.from(new Set(eventMetrics.map((event) => event.location))).map((name) => ({
      name,
      count: eventMetrics.filter((event) => event.location === name).length,
    }));

    return {
      totalEvents: events.length,
      upcomingEvents: events.filter((event) => new Date(event.startDate).getTime() > Date.now() && event.status !== 'Cancelado').length,
      completedEvents: events.filter((event) => event.endDate && new Date(event.endDate).getTime() < Date.now() && event.status !== 'Cancelado').length,
      totalRegistrations: operationalRegistrations.length,
      confirmedParticipants,
      pendingRegistrations,
      attendanceCount,
      attendanceRate: confirmedParticipants ? Math.round(attendanceCount * 1000 / confirmedParticipants) / 10 : 0,
      occupancyRate: totalCapacity ? Math.round(confirmedParticipants * 1000 / totalCapacity) / 10 : 0,
      events: eventMetrics,
      registrationTrend: Array.from(trendMap.values()).sort((a, b) => a.period.localeCompare(b.period)),
      categories,
      locations,
      professors: user.role === 'Administrador'
        ? Array.from(new Map(Array.from(mockUsers.values())
            .filter((item) => item.role === 'Professor')
            .map((item) => [item.id, { id: item.id, name: item.name }])).values())
        : [],
    } as T;
  }

  if (pathOnly === '/events' && method === 'GET') {
    const search = (query.get('search') || '').toLowerCase();
    const category = (query.get('category') || '').toLowerCase();
    let list = Array.from(mockEvents.values());
    if (search) list = list.filter((e) => e.title.toLowerCase().includes(search) || e.description.toLowerCase().includes(search));
    if (category && category !== 'todos') list = list.filter((e) => e.category.toLowerCase() === category);
    return list as T;
  }

  if (pathOnly === '/events' && method === 'POST') {
    const user = getMockCurrentUser();
    if (!user || user.role === 'Aluno') mockError(403, 'Sem permissão.');
    if (Date.parse(String(body.startDate)) < Date.now() + 24 * 60 * 60 * 1000) mockError(400, 'O início do evento deve ocorrer pelo menos 24 horas após o horário atual.');
    if (Date.parse(String(body.endDate)) - Date.parse(String(body.startDate)) < 15 * 60 * 1000) mockError(400, 'O evento deve durar pelo menos 15 minutos.');
    if (body.modality === 'Online' && (!/^https:\/\//i.test(String(body.meetingUrl || '')) || !URL.canParse(String(body.meetingUrl)))) mockError(400, 'Informe uma URL HTTPS válida para a reunião online.');
    const id = String(mockEvents.size + 1);
    const created: MockEvent = {
      id,
      title: body.title,
      description: body.description,
      category: body.category,
      modality: body.modality,
      startDate: body.startDate,
      endDate: body.endDate,
      dayMonth: body.dayMonth,
      workload: body.workload,
      location: body.location,
      meetingUrl: body.modality === 'Online' ? String(body.meetingUrl) : undefined,
      totalSlots: Number(body.totalSlots || 50),
      enrolledSlots: 0,
      status: 'Aberto',
      organizerId: user.id,
      organizerName: user.name,
      organizerEmail: user.email,
      activities: (Array.isArray(body.activities) ? body.activities : []).map((activity: any, index: number) => ({
        id: String(activity.id || `act-${Date.now()}-${index}`),
        title: String(activity.title || ''),
        description: activity.description ? String(activity.description) : undefined,
        type: activity.type ? String(activity.type) : undefined,
        time: String(activity.time || 'Horário a definir'),
        startDate: activity.startDate ? String(activity.startDate) : undefined,
        endDate: activity.endDate ? String(activity.endDate) : undefined,
        speaker: activity.speaker ? String(activity.speaker) : undefined,
        location: activity.location ? String(activity.location) : undefined,
        availableSlots: activity.availableSlots ? Number(activity.availableSlots) : undefined,
        order: index + 1,
      })) as MockEvent['activities'],
    };
    mockEvents.set(id, created);
    return created as T;
  }

  const eventQrMatch = pathOnly.match(/^\/events\/([^/]+)\/qrcode$/);
  if (eventQrMatch) {
    const eventId = decodeURIComponent(eventQrMatch[1]);
    const ev = mockEvents.get(eventId);
    if (!ev) mockError(404, 'Evento não encontrado.');
    if (ev.status === 'Cancelado' || ev.status === 'Encerrado') mockError(400, 'Não é possível disponibilizar QR Code para evento cancelado ou encerrado.');
    if (method === 'GET') {
      const qr = mockQrCodes.get(eventId);
      if (!qr) mockError(404, 'Nenhum QR Code ativo.');
      return qr as T;
    }
    const created: MockQrCode = {
      eventId,
      eventTitle: ev.title,
      token: `mock-qr-${eventId}-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400_000).toISOString(),
      isActive: true,
    };
    mockQrCodes.set(eventId, created);
    return created as T;
  }

  const managementEventMatch = pathOnly.match(/^\/events\/([^/]+)\/manage$/);
  if (managementEventMatch && method === 'GET') {
    const user = getMockCurrentUser();
    const ev = mockEvents.get(decodeURIComponent(managementEventMatch[1]));
    if (!user || !ev || (user.role === 'Professor' && ev.organizerId !== user.id)) mockError(403, 'Sem permissão.');
    return ev as T;
  }

  const eventByIdMatch = pathOnly.match(/^\/events\/([^/]+)$/);
  if (eventByIdMatch) {
    const id = decodeURIComponent(eventByIdMatch[1]);
    const ev = mockEvents.get(id);
    if (!ev) mockError(404, 'Evento não encontrado.');
    if (method === 'GET') return ev as T;
    if (method === 'PUT') {
      const updated = {
        ...ev,
        ...body,
        id,
        activities: Array.isArray(body.activities)
          ? body.activities.map((activity: any, index: number) => ({
              id: String(activity.id || `act-${Date.now()}-${index}`),
              title: String(activity.title || ''),
              description: activity.description ? String(activity.description) : undefined,
              type: activity.type ? String(activity.type) : undefined,
              time: String(activity.time || 'Horário a definir'),
              startDate: activity.startDate ? String(activity.startDate) : undefined,
              endDate: activity.endDate ? String(activity.endDate) : undefined,
              speaker: activity.speaker ? String(activity.speaker) : undefined,
              location: activity.location ? String(activity.location) : undefined,
              availableSlots: activity.availableSlots ? Number(activity.availableSlots) : undefined,
              order: index + 1,
            }))
          : ev.activities,
      };
      mockEvents.set(id, updated);
      return updated as T;
    }
    if (method === 'DELETE') {
      mockEvents.delete(id);
      return null as T;
    }
  }

  // Registrations
  if (pathOnly === '/registrations' && method === 'POST') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Não autenticado.');
    const ev = mockEvents.get(String(body.eventId));
    if (!ev) mockError(404, 'Evento não encontrado.');
    if (Array.from(mockRegistrations.values()).some((registration) =>
      registration.userId === user.id && registration.eventId === ev.id && registration.status !== 'cancelado'
    )) mockError(409, 'Você já está inscrito neste evento.');
    const occupied = syncMockEventOccupancy(ev.id);
    if (ev.status !== 'Aberto' || occupied >= ev.totalSlots) mockError(400, 'Não há vagas disponíveis para este evento.');
    const reg: MockRegistration = {
      id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: user.id,
      eventId: ev.id,
      eventTitle: ev.title,
      date: formatIsoToDatePtBr(ev.startDate),
      status: 'confirmado',
      ticketCode: `IFCE-2026-${String(mockRegistrations.size + 1).padStart(4, '0')}`,
    };
    mockRegistrations.set(reg.id, reg);
    syncMockEventOccupancy(ev.id);
    if (ev.enrolledSlots >= ev.totalSlots) ev.status = 'Esgotado';
    return reg as T;
  }

  if (pathOnly === '/registrations/my/participations' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Não autenticado.');
    const rows = Array.from(mockAttendances.values()).filter((attendance) => attendance.userId === user.id && attendance.checkInAt && attendance.status !== 'ausente').flatMap((attendance) => {
      const event = mockEvents.get(attendance.eventId);
      if (!event || event.status === 'Cancelado' || Date.parse(String(event.endDate || event.startDate)) > Date.now()) return [];
      const certificate = Array.from(mockCertificates.values()).find((item) => item.userId === user.id && item.eventId === event.id);
      return [{
        eventId: event.id,
        title: event.title,
        description: event.description,
        startDate: event.startDate,
        endDate: event.endDate || event.startDate,
        location: event.location,
        modality: event.modality,
        organizerName: event.organizerName || 'Docente IFCE',
        attendanceStatus: attendance.status === 'presente' ? 'presente_aprovada' : 'aguardando_validacao',
        certificateStatus: attendance.status !== 'presente' ? 'aguardando_validacao' :
          certificate?.status === 'Valido' ? 'disponivel' : certificate?.status === 'Revogado' ? 'revogado' : 'indisponivel',
        certificateId: certificate?.status === 'Valido' ? certificate.id : undefined,
      }];
    });
    const page = Math.max(1, Number(query.get('page') || 1));
    const pageSize = Math.min(50, Math.max(1, Number(query.get('pageSize') || 20)));
    return { items: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page, pageSize } as T;
  }

  if (pathOnly === '/registrations/my' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Não autenticado.');
    return Array.from(mockRegistrations.values()).filter((r) => r.userId === user.id).map((r) => ({
      ...r,
      meetingUrl: r.status === 'confirmado' && mockEvents.get(r.eventId)?.status !== 'Cancelado' ? mockEvents.get(r.eventId)?.meetingUrl : undefined,
    })) as T;
  }

  const regTicketMatch = pathOnly.match(/^\/registrations\/([^/]+)\/ticket$/);
  if (regTicketMatch && method === 'GET') {
    const user = getMockCurrentUser();
    const reg = mockRegistrations.get(regTicketMatch[1]);
    if (!user || !reg) mockError(404, 'Ticket não encontrado.');
    const ev = mockEvents.get(reg.eventId);
    return {
      id: reg.id,
      organizer: 'IFCE - Campus Cedro',
      year: '2026',
      eventTitle: reg.eventTitle,
      eventDescription: ev?.description,
      date: reg.date,
      time: ev ? `${formatIsoToTimePtBr(ev.startDate) || '08:00'}` : '08:00',
      location: ev?.location || 'Campus Cedro',
      statusLabel: 'Confirmado',
      ticketNumber: reg.ticketCode,
      participantName: user.name,
      participantMatricula: user.matricula || user.siape || '---',
    } as T;
  }

  const regCancelMatch = pathOnly.match(/^\/registrations\/([^/]+)\/cancel$/);
  if (regCancelMatch && method === 'PATCH') {
    const reg = mockRegistrations.get(regCancelMatch[1]);
    if (!reg) mockError(404, 'Inscrição não encontrada.');
    if (reg.status !== 'cancelado') {
      reg.status = 'cancelado';
      const event = mockEvents.get(reg.eventId);
      if (event) {
        syncMockEventOccupancy(event.id);
        if (event.status === 'Esgotado' && event.enrolledSlots < event.totalSlots) event.status = 'Aberto';
      }
    }
    return reg as T;
  }

  // Attendance & Certificates
  const attEventMatch = pathOnly.match(/^\/attendance\/event\/([^/]+)$/);
  if (attEventMatch && method === 'GET') {
    return Array.from(mockAttendances.values()).filter((a) => a.eventId === attEventMatch[1]) as T;
  }

  if (pathOnly === '/attendance/bulk' && method === 'POST') {
    const event = mockEvents.get(String(body.eventId));
    if (!event || event.status === 'Cancelado' || !event.endDate || Date.now() < Date.parse(event.endDate)) {
      mockError(400, 'A aprovação das presenças estará disponível após o encerramento do evento.');
    }
    for (const item of body.attendances || []) {
      const att = mockAttendances.get(item.id);
      if (att) {
        att.status = item.status;
        if (item.status === 'presente') att.checkInAt ||= new Date().toISOString();
      }
    }
    return null as T;
  }

  if (pathOnly === '/attendance/check-in' && method === 'POST') {
    const qr = Array.from(mockQrCodes.values()).find((q) => q.token === body.token);
    if (!qr || !qr.isActive || Date.now() >= Date.parse(qr.expiresAt)) mockError(404, 'QR Code inválido ou expirado.');
    const event = mockEvents.get(qr.eventId);
    const now = Date.now();
    if (!event || event.status === 'Cancelado' || event.status === 'Encerrado') mockError(400, 'O check-in não está disponível para este evento.');
    if (now < Date.parse(event.startDate)) mockError(400, 'O período de check-in deste evento ainda não começou.');
    if (now >= Date.parse(event.endDate)) mockError(400, 'O período de check-in deste evento foi encerrado.');
    const user = getMockCurrentUser();
    if (!user || String(body.email).toLowerCase() !== user.email.toLowerCase() || String(body.name).toLowerCase() !== user.name.toLowerCase()) {
      mockError(400, 'Os dados informados devem corresponder aos da conta autenticada.');
    }
    const registration = Array.from(mockRegistrations.values()).find((item) =>
      item.eventId === qr.eventId && item.userId === user?.id && item.status === 'confirmado'
    );
    if (!user || !registration) mockError(403, 'Você não possui inscrição confirmada neste evento.');
    let attendance = Array.from(mockAttendances.values()).find((item) => item.eventId === qr.eventId && item.userId === user.id);
    const alreadyRegistered = Boolean(attendance?.checkInAt);
    if (!attendance) {
      attendance = {
        id: registration.id,
        eventId: qr.eventId,
        userId: user.id,
        name: user.name,
        email: user.email,
        matricula: user.matricula || '---',
        status: 'pendente',
        registrationStatus: 'confirmado',
        checkInAt: null,
        certificateIssued: false,
      };
      mockAttendances.set(attendance.id, attendance);
    }
    if (!alreadyRegistered) {
      attendance.status = 'pendente';
      attendance.checkInAt = new Date().toISOString();
    }
    return {
      eventId: qr.eventId,
      eventTitle: qr.eventTitle,
      status: attendance.status === 'presente' ? 'presente' : attendance.status === 'ausente' ? 'ausente' : 'aguardando_aprovacao',
      checkedInAt: attendance.checkInAt || new Date().toISOString(),
      alreadyRegistered,
    } as T;
  }

  if (pathOnly === '/certificates/my' && method === 'GET') {
    const user = getMockCurrentUser();
    if (!user) mockError(401, 'Não autenticado.');
    return Array.from(mockCertificates.values()).filter((c) => c.userId === user.id && c.status === 'Valido') as T;
  }

  const certValMatch = pathOnly.match(/^\/certificates\/validate\/([^/]+)$/);
  if (certValMatch && method === 'GET') {
    const code = decodeURIComponent(certValMatch[1]).toUpperCase();
    const cert = Array.from(mockCertificates.values()).find((c) => c.validationCode.toUpperCase() === code && c.status === 'Valido');
    if (!cert) mockError(404, 'Código inválido ou revogado.');
    return {
      valid: true,
      validationCode: cert.validationCode,
      participantName: cert.participantName,
      eventTitle: cert.eventTitle,
      workload: cert.workload,
      issueDate: cert.issueDate,
      institution: 'IFCE - Campus Cedro',
    } as T;
  }

  if (pathOnly === '/certificates/issue' && method === 'POST') {
    return { totalIssued: 1, issuedCodes: [`IFCE-CED-2026-CERT-${Date.now().toString(36).toUpperCase()}`] } as T;
  }

  // Admin routes
  if (pathOnly.startsWith('/admin/')) {
    const actor = getMockCurrentUser();
    if (!actor) mockError(401, 'Não autenticado.');
    if (actor.role !== 'Administrador') mockError(403, 'Acesso restrito a administradores.');

    if (pathOnly === '/admin/metricas' && method === 'GET') {
      const list = Array.from(mockUsers.values());
      const evs = Array.from(mockEvents.values());
      const certs = Array.from(mockCertificates.values());
      const activeRegistrations = Array.from(mockRegistrations.values()).filter((registration) => registration.status !== 'cancelado');
      return {
        totalUsers: list.length,
        usersByRole: {
          Aluno: list.filter((u) => u.role === 'Aluno').length,
          Professor: list.filter((u) => u.role === 'Professor').length,
          Administrador: list.filter((u) => u.role === 'Administrador').length,
        },
        activeUsers: list.filter((u) => u.isActive !== false).length,
        inactiveUsers: list.filter((u) => u.isActive === false).length,
        totalEvents: evs.length,
        activeEvents: evs.filter((e) => e.status === 'Aberto').length,
        totalRegistrations: activeRegistrations.length,
        confirmedParticipants: activeRegistrations.filter((registration) => registration.status === 'confirmado').length,
        pendingRegistrations: activeRegistrations.filter((registration) => registration.status === 'pendente').length,
        occupiedSlots: evs.filter((event) => event.status !== 'Cancelado')
          .reduce((sum, event) => sum + syncMockEventOccupancy(event.id), 0),
        issuedCertificates: certs.filter((c) => c.status === 'Valido').length,
        revokedCertificates: certs.filter((c) => c.status === 'Revogado').length,
      } as T;
    }

    if (pathOnly === '/admin/auditoria/vagas' && method === 'GET') {
      return Array.from(mockEvents.values()).flatMap((event) => {
        const calculated = countRegistrations(event.id, 'confirmado');
        const stored = event.enrolledSlots;
        if (calculated === stored) return [];
        return [{
          eventId: event.id,
          eventTitle: event.title,
          eventStatus: event.status,
          totalSlots: event.totalSlots,
          storedOccupiedSlots: stored,
          calculatedOccupiedSlots: calculated,
          difference: stored - calculated,
        }];
      }) as T;
    }

    if (pathOnly === '/admin/usuarios' && method === 'GET') {
      const search = (query.get('search') || '').trim().toLowerCase();
      const roleFilter = (query.get('role') || 'Todos').trim();
      const statusFilter = (query.get('status') || 'Todos').trim();
      const page = Math.max(1, Number(query.get('page') || 1));
      const pageSize = Math.max(1, Math.min(50, Number(query.get('pageSize') || 10)));

      let list = Array.from(mockUsers.values());
      if (search) {
        list = list.filter(
          (u) =>
            u.name.toLowerCase().includes(search) ||
            u.email.toLowerCase().includes(search) ||
            (u.matricula && u.matricula.toLowerCase().includes(search)) ||
            (u.siape && u.siape.toLowerCase().includes(search))
        );
      }
      if (roleFilter !== 'Todos') list = list.filter((u) => u.role === roleFilter);
      if (statusFilter === 'Ativo') list = list.filter((u) => u.isActive !== false);
      if (statusFilter === 'Inativo') list = list.filter((u) => u.isActive === false);

      const total = list.length;
      const start = (page - 1) * pageSize;
      const items = list.slice(start, start + pageSize).map((u) => ({
        ...toPublicUser(u),
        registrationsCount: Array.from(mockRegistrations.values()).filter(
          (r) => r.userId === u.id && r.status !== 'cancelado'
        ).length,
        certificatesCount: Array.from(mockCertificates.values()).filter(
          (c) => c.userId === u.id && c.status === 'Valido'
        ).length,
      }));
      return { items, total, page, pageSize } as T;
    }

    const userByIdMatch = pathOnly.match(/^\/admin\/usuarios\/([^/]+)$/);
    if (userByIdMatch && method === 'GET') {
      const target = mockUsers.get(decodeURIComponent(userByIdMatch[1]));
      if (!target) mockError(404, 'Usuário não encontrado.');
      return {
        ...toPublicUser(target),
        registrationsCount: Array.from(mockRegistrations.values()).filter(
          (r) => r.userId === target.id && r.status !== 'cancelado'
        ).length,
        certificatesCount: Array.from(mockCertificates.values()).filter(
          (c) => c.userId === target.id && c.status === 'Valido'
        ).length,
      } as T;
    }

    const userRoleMatch = pathOnly.match(/^\/admin\/usuarios\/([^/]+)\/papel$/);
    if (userRoleMatch && method === 'PATCH') {
      const target = mockUsers.get(decodeURIComponent(userRoleMatch[1]));
      if (!target) mockError(404, 'Usuário não encontrado.');
      const nextRole = body.role as UserRole;
      if (!['Aluno', 'Professor', 'Administrador'].includes(nextRole)) {
        mockError(400, 'Papel inválido.');
      }
      if (target.isRootAdministrator && nextRole !== 'Administrador') mockError(403, 'O administrador raiz é protegido e não pode ser rebaixado.');
      if (nextRole === 'Professor' && !target.siape) mockError(400, 'Informe um SIAPE antes de atribuir o perfil de Professor.');
      if (target.id === actor.id && nextRole !== 'Administrador') {
        mockError(409, 'Você não pode remover o próprio acesso de Administrador.');
      }
      const prev = target.role;
      target.role = nextRole;
      logMockAudit(actor, 'ALTERAR_PAPEL', 'Usuario', `${target.name} (${prev} -> ${nextRole})`);
      return toPublicUser(target) as T;
    }

    const userStatusMatch = pathOnly.match(/^\/admin\/usuarios\/([^/]+)\/status$/);
    if (userStatusMatch && method === 'PATCH') {
      const target = mockUsers.get(decodeURIComponent(userStatusMatch[1]));
      if (!target) mockError(404, 'Usuário não encontrado.');
      const isActive = Boolean(body.isActive);
      if (target.isRootAdministrator && !isActive) mockError(403, 'A conta do administrador raiz não pode ser desativada.');
      if (target.id === actor.id && !isActive) {
        mockError(409, 'Você não pode desativar sua própria conta de Administrador.');
      }
      target.isActive = isActive;
      logMockAudit(actor, isActive ? 'ATIVAR_CONTA' : 'DESATIVAR_CONTA', 'Usuario', target.name);
      return toPublicUser(target) as T;
    }

    const userConfirmationMatch = pathOnly.match(/^\/admin\/usuarios\/([^/]+)\/confirmation-email$/);
    if (userConfirmationMatch && method === 'POST') {
      const target = mockUsers.get(decodeURIComponent(userConfirmationMatch[1]));
      if (!target) mockError(404, 'Usuário não encontrado.');
      logMockAudit(actor, 'REENVIAR_CONFIRMACAO_EMAIL', 'Usuario', target.email);
      return { sentTo: target.email, sentAt: new Date().toISOString() } as T;
    }

    if (pathOnly === '/admin/eventos' && method === 'GET') {
      const search = (query.get('search') || '').trim().toLowerCase();
      const statusFilter = (query.get('status') || 'Todos').trim();
      let list = Array.from(mockEvents.values());
      if (search) {
        list = list.filter(
          (e) =>
            e.title.toLowerCase().includes(search) ||
            e.location.toLowerCase().includes(search) ||
            (e.organizerName && e.organizerName.toLowerCase().includes(search))
        );
      }
      if (statusFilter !== 'Todos') list = list.filter((e) => e.status === statusFilter);
      return list as T;
    }

    const adminEventCancelMatch = pathOnly.match(/^\/admin\/eventos\/([^/]+)\/cancelar$/);
    if (adminEventCancelMatch && method === 'PATCH') {
      const ev = mockEvents.get(decodeURIComponent(adminEventCancelMatch[1]));
      if (!ev) mockError(404, 'Evento não encontrado.');
      ev.status = 'Cancelado';
      logMockAudit(actor, 'CANCELAR_EVENTO', 'Evento', ev.title);
      return ev as T;
    }

    const adminEventByIdMatch = pathOnly.match(/^\/admin\/eventos\/([^/]+)$/);
    if (adminEventByIdMatch) {
      const id = decodeURIComponent(adminEventByIdMatch[1]);
      const ev = mockEvents.get(id);
      if (!ev) mockError(404, 'Evento não encontrado.');
      if (method === 'PUT') {
        const updated = { ...ev, ...body, id };
        mockEvents.set(id, updated);
        logMockAudit(actor, 'EDITAR_EVENTO', 'Evento', updated.title);
        return updated as T;
      }
      if (method === 'DELETE') {
        mockEvents.delete(id);
        logMockAudit(actor, 'EXCLUIR_EVENTO', 'Evento', ev.title);
        return null as T;
      }
    }

    if (pathOnly === '/admin/certificados' && method === 'GET') {
      const search = (query.get('search') || '').trim().toLowerCase();
      const statusFilter = (query.get('status') || 'Todos').trim();
      let list = Array.from(mockCertificates.values());
      if (search) {
        list = list.filter(
          (c) =>
            c.validationCode.toLowerCase().includes(search) ||
            c.participantName.toLowerCase().includes(search) ||
            c.eventTitle.toLowerCase().includes(search)
        );
      }
      if (statusFilter !== 'Todos') list = list.filter((c) => c.status === statusFilter);
      return list as T;
    }

    const adminCertRevokeMatch = pathOnly.match(/^\/admin\/certificados\/([^/]+)\/revogar$/);
    if (adminCertRevokeMatch && method === 'PATCH') {
      const cert = mockCertificates.get(decodeURIComponent(adminCertRevokeMatch[1]));
      if (!cert) mockError(404, 'Certificado não encontrado.');
      cert.status = 'Revogado';
      logMockAudit(actor, 'REVOGAR_CERTIFICADO', 'Certificado', `${cert.validationCode} (${cert.participantName})`);
      return cert as T;
    }

    const adminCertReissueMatch = pathOnly.match(/^\/admin\/certificados\/([^/]+)\/reemitir$/);
    if (adminCertReissueMatch && method === 'POST') {
      const cert = mockCertificates.get(decodeURIComponent(adminCertReissueMatch[1]));
      if (!cert) mockError(404, 'Certificado não encontrado.');
      cert.status = 'Valido';
      cert.validationCode = `IFCE-CED-2026-CERT-${Date.now().toString(36).toUpperCase()}`;
      cert.issueDate = formatIsoToDatePtBr(new Date().toISOString());
      logMockAudit(actor, 'REEMITIR_CERTIFICADO', 'Certificado', `${cert.validationCode} (${cert.participantName})`);
      return cert as T;
    }

    if (pathOnly === '/admin/auditoria' && method === 'GET') {
      const limit = Math.max(1, Math.min(100, Number(query.get('limit') || 50)));
      return mockAuditLogs.slice(0, limit) as T;
    }
  }

  mockError(404, `Rota mock não implementada: ${method} ${pathOnly}`);
}

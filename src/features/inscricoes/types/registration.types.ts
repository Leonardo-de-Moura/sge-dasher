export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  date: string;
  status: 'confirmado' | 'pendente' | 'cancelado';
  ticketCode: string;
  meetingUrl?: string;
}

export interface StudentParticipation {
  eventId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  modality: string;
  organizerName: string;
  attendanceStatus: 'presente_aprovada' | 'aguardando_validacao';
  certificateStatus: 'disponivel' | 'aguardando_validacao' | 'indisponivel' | 'revogado';
  certificateId?: string;
}

export interface TicketDetails {
  id: string;
  organizer: string;
  year: string;
  eventTitle: string;
  eventDescription?: string;
  date: string;
  time: string;
  location: string;
  statusLabel: string;
  ticketNumber: string;
  participantName: string;
  participantMatricula: string;
}

export interface ParticipantAttendance {
  id: string;
  name: string;
  email: string;
  matricula: string;
  status: 'presente' | 'ausente' | 'pendente';
  registrationStatus: 'confirmado' | 'pendente';
  checkInAt?: string | null;
  avatarUrl?: string;
  certificateIssued?: boolean;
}

export interface CheckInResult {
  eventId: string;
  eventTitle: string;
  status: 'presente' | 'ausente' | 'aguardando_aprovacao';
  checkedInAt: string;
  alreadyRegistered: boolean;
}

export interface EventQrCodeData {
  eventId: string;
  eventTitle: string;
  token: string;
  generatedAt: string;
  expiresAt: string;
  isActive: boolean;
}

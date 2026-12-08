export interface Activity {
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
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  modality: 'Presencial' | 'Online' | 'Híbrido';
  startDate: string;
  endDate?: string;
  rawStartDate?: string;
  rawEndDate?: string;
  startTime?: string;
  endTime?: string;
  workload: string;
  location: string;
  totalSlots: number;
  enrolledSlots: number;
  status: 'Aberto' | 'Esgotado' | 'Encerrado' | 'Cancelado';
  dayMonth: string;
  imageUrl?: string;
  meetingUrl?: string;
  organizerId?: string;
  organizerName?: string;
  organizerEmail?: string;
  activities?: Activity[];
}

export interface CreateEventRequest {
  title: string;
  description: string;
  category: string;
  modality: 'Presencial' | 'Online' | 'Híbrido';
  startDate: string;
  endDate: string;
  workload: string;
  location: string;
  meetingUrl?: string;
  totalSlots: number;
  dayMonth?: string;
  activities?: Activity[];
}

export type UpdateEventRequest = Partial<CreateEventRequest> & {
  status?: EventItem['status'];
};

export interface DashboardStats {
  eventsUnderManagement: number;
  activeEventsCount: number;
  totalEnrolledCount: number;
  occupiedSlots: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  todayNewEnrolledCount: number;
  confirmedAttendancePercentage: number;
  issuedCertificatesCount: number;
  pendingCertificatesCount: number;
}

export interface PerformanceDashboardFilter {
  startDateFrom?: string;
  startDateTo?: string;
  category?: string;
  status?: string;
  eventId?: string;
  organizerId?: string;
}

export interface EventPerformance {
  id: string;
  title: string;
  organizerName: string;
  category: string;
  status: EventItem['status'];
  startDate: string;
  location: string;
  totalSlots: number;
  registrations: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  attendanceCount: number;
  attendanceRate: number;
  occupancyRate: number;
}

export interface RegistrationTrend {
  period: string;
  registrations: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  attendanceCount: number;
}

export interface PerformanceDimension {
  name: string;
  count: number;
}

export interface ProfessorFilterOption {
  id: string;
  name: string;
}

export interface PerformanceDashboard {
  totalEvents: number;
  upcomingEvents: number;
  completedEvents: number;
  totalRegistrations: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  attendanceCount: number;
  attendanceRate: number;
  occupancyRate: number;
  events: EventPerformance[];
  registrationTrend: RegistrationTrend[];
  categories: PerformanceDimension[];
  locations: PerformanceDimension[];
  professors: ProfessorFilterOption[];
}

export interface Activity {
  id: string;
  title: string;
  time: string;
  speaker?: string;
  location?: string;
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
  totalSlots: number;
  dayMonth?: string;
}

export type UpdateEventRequest = Partial<CreateEventRequest> & {
  status?: EventItem['status'];
};

export interface DashboardStats {
  eventsUnderManagement: number;
  activeEventsCount: number;
  totalEnrolledCount: number;
  todayNewEnrolledCount: number;
  confirmedAttendancePercentage: number;
  issuedCertificatesCount: number;
  pendingCertificatesCount: number;
}

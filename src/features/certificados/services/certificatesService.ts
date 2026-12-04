import { httpDownloadBlob, httpRequest } from '../../../shared/api/httpClient';
import type {
  CertificateItem,
  IssueResult,
  ValidatedCertificate,
} from '../types/certificate.types';

export const certificatesService = {
  getMyCertificates: (): Promise<CertificateItem[]> =>
    httpRequest<CertificateItem[]>('/certificates/my'),

  validateCertificate: (code: string): Promise<ValidatedCertificate> =>
    httpRequest<ValidatedCertificate>(`/certificates/validate/${encodeURIComponent(code)}`),

  issueCertificates: (eventId: string, attendanceIds?: string[]): Promise<IssueResult> =>
    httpRequest<IssueResult>('/certificates/issue', {
      method: 'POST',
      body: JSON.stringify({ eventId, attendanceIds }),
    }),

  downloadCertificatePdf: (certificateId: string, filename?: string): Promise<void> =>
    httpDownloadBlob(
      `/certificates/${encodeURIComponent(certificateId)}/download`,
      filename || `certificado-${certificateId}.pdf`
    ),
};

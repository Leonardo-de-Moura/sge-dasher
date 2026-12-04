export interface CertificateItem {
  id: string;
  eventId: string;
  eventTitle: string;
  issueDate: string;
  workload: string;
  validationCode: string;
  participantName: string;
}

export interface ValidatedCertificate {
  valid: boolean;
  validationCode: string;
  participantName: string;
  eventTitle: string;
  workload: string;
  issueDate: string;
  institution: string;
}

export interface IssueResult {
  totalIssued: number;
  issuedCodes: string[];
}

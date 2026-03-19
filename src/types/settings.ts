export interface SystemSettings {
  // General Settings
  organisationName: string;
  contactEmail: string;
  contactPhone: string;
  timeZone: string;
  dateFormat: number; // Choice field value (100000000, 100000001, etc.)
  currency: string;
  language: string;

  // Case Configuration
  defaultCaseStatus: string;
  caseNumberPrefix: string;
  autoAssignmentEnabled: boolean;
  caseClosureApproval: boolean;
  defaultSLADays: number;

  // Email & Notifications
  smtpServer: string;
  smtpPort: number;
  smtpUsername: string;
  smtpPassword: string;
  emailSignature: string;
  notificationsEnabled: boolean;
  defaultCCEmail: string;

  // Document Management
  maxFileUploadSizeMB: number;
  allowedFileTypes: string[];
  documentRetentionDays: number;
  autoFolderCreation: boolean;

  // Workflow & Automation
  autoEscalationEnabled: boolean;
  escalationThresholdDays: number;
  reminderIntervalDays: number;
  autoTaskAssignment: boolean;

  // Branding
  companyLogoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  customCSS: string;

  // Security & Compliance
  passwordMinLength: number;
  sessionTimeoutMinutes: number;
  twoFactorAuthEnabled: boolean;
  auditLogRetentionDays: number;
  dataBackupFrequency: number; // Choice field value
}

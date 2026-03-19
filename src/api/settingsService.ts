import type { SystemSettings } from "../types/settings";

// Dataverse settings entity name - the plural collection name for Web API
// Logical name: cm_systemsettings -> Collection name: cm_systemsettingses
const SETTINGS_ENTITY = "cm_systemsettingses";

interface DataverseSettings {
  cm_systemsettingsid: string;
  cm_name: string;
  cm_contactemail: string;
  cm_contactphone: string;
  cm_timezone: string;
  cm_dateformat: number; // Choice field - numeric value
  cm_currency: string;
  cm_language: string;
  cm_defaultcasestatus: string;
  cm_casenumberprefix: string;
  cm_autoassignmentenabled: boolean;
  cm_caseclosureapproval: boolean;
  cm_defaultdays: number;
  cm_smtpserver: string;
  cm_smtpport: number;
  cm_smtpusername: string;
  cm_smtppassword: string;
  cm_emailsignature: string;
  cm_notificationsenabled: boolean;
  cm_defaultccemail: string;
  cm_maxfileuploadsizemb: number;
  cm_allowedfiletypes: string;
  cm_documentretentiondays: number;
  cm_autofoldercreation: boolean;
  cm_autoescalationenabled: boolean;
  cm_escalationthresholddays: number;
  cm_reminderintervaldays: number;
  cm_autotaskassignment: boolean;
  cm_companylogourl: string;
  cm_primarycolour: string;
  cm_secondarycolour: string;
  cm_customcss: string;
  cm_passwordlength: number;
  cm_sessiontimeoutminutes: number;
  cm_twofactorauthenabled: boolean;
  cm_auditloginretentiondays: number;
  cm_databackupfrequency: number; // Choice field - numeric value
}

function mapDataverseSettings(dvSettings: DataverseSettings): SystemSettings {
  return {
    organisationName: dvSettings.cm_name || "",
    contactEmail: dvSettings.cm_contactemail || "",
    contactPhone: dvSettings.cm_contactphone || "",
    timeZone: dvSettings.cm_timezone || "UTC",
    dateFormat: dvSettings.cm_dateformat || 100000000, // Default to DD/MM/YYYY
    currency: dvSettings.cm_currency || "GBP",
    language: dvSettings.cm_language || "en-GB",
    defaultCaseStatus: dvSettings.cm_defaultcasestatus || "Open",
    caseNumberPrefix: dvSettings.cm_casenumberprefix || "CASE-",
    autoAssignmentEnabled: dvSettings.cm_autoassignmentenabled ?? false,
    caseClosureApproval: dvSettings.cm_caseclosureapproval ?? false,
    defaultSLADays: dvSettings.cm_defaultdays || 30,
    smtpServer: dvSettings.cm_smtpserver || "",
    smtpPort: dvSettings.cm_smtpport || 587,
    smtpUsername: dvSettings.cm_smtpusername || "",
    smtpPassword: dvSettings.cm_smtppassword || "",
    emailSignature: dvSettings.cm_emailsignature || "",
    notificationsEnabled: dvSettings.cm_notificationsenabled ?? true,
    defaultCCEmail: dvSettings.cm_defaultccemail || "",
    maxFileUploadSizeMB: dvSettings.cm_maxfileuploadsizemb || 25,
    allowedFileTypes: dvSettings.cm_allowedfiletypes?.split(",") || [".pdf", ".docx", ".xlsx"],
    documentRetentionDays: dvSettings.cm_documentretentiondays || 365,
    autoFolderCreation: dvSettings.cm_autofoldercreation ?? true,
    autoEscalationEnabled: dvSettings.cm_autoescalationenabled ?? false,
    escalationThresholdDays: dvSettings.cm_escalationthresholddays || 7,
    reminderIntervalDays: dvSettings.cm_reminderintervaldays || 3,
    autoTaskAssignment: dvSettings.cm_autotaskassignment ?? false,
    companyLogoUrl: dvSettings.cm_companylogourl || "",
    primaryColor: dvSettings.cm_primarycolour || "#1e3a8a",
    secondaryColor: dvSettings.cm_secondarycolour || "#4f46e5",
    customCSS: dvSettings.cm_customcss || "",
    passwordMinLength: dvSettings.cm_passwordlength || 8,
    sessionTimeoutMinutes: dvSettings.cm_sessiontimeoutminutes || 30,
    twoFactorAuthEnabled: dvSettings.cm_twofactorauthenabled ?? false,
    auditLogRetentionDays: dvSettings.cm_auditloginretentiondays || 90,
    dataBackupFrequency: dvSettings.cm_databackupfrequency || 100000000, // Default to first option
  };
}

function mapToDataverseSettings(settings: Partial<SystemSettings>): Partial<DataverseSettings> {
  return {
    cm_name: settings.organisationName,
    cm_contactemail: settings.contactEmail,
    cm_contactphone: settings.contactPhone,
    cm_timezone: settings.timeZone,
    cm_dateformat: settings.dateFormat,
    cm_currency: settings.currency,
    cm_language: settings.language,
    cm_defaultcasestatus: settings.defaultCaseStatus,
    cm_casenumberprefix: settings.caseNumberPrefix,
    cm_autoassignmentenabled: settings.autoAssignmentEnabled,
    cm_caseclosureapproval: settings.caseClosureApproval,
    cm_defaultdays: settings.defaultSLADays,
    cm_smtpserver: settings.smtpServer,
    cm_smtpport: settings.smtpPort,
    cm_smtpusername: settings.smtpUsername,
    cm_smtppassword: settings.smtpPassword,
    cm_emailsignature: settings.emailSignature,
    cm_notificationsenabled: settings.notificationsEnabled,
    cm_defaultccemail: settings.defaultCCEmail,
    cm_maxfileuploadsizemb: settings.maxFileUploadSizeMB,
    cm_allowedfiletypes: settings.allowedFileTypes?.join(","),
    cm_documentretentiondays: settings.documentRetentionDays,
    cm_autofoldercreation: settings.autoFolderCreation,
    cm_autoescalationenabled: settings.autoEscalationEnabled,
    cm_escalationthresholddays: settings.escalationThresholdDays,
    cm_reminderintervaldays: settings.reminderIntervalDays,
    cm_autotaskassignment: settings.autoTaskAssignment,
    cm_companylogourl: settings.companyLogoUrl,
    cm_primarycolour: settings.primaryColor,
    cm_secondarycolour: settings.secondaryColor,
    cm_customcss: settings.customCSS,
    cm_passwordlength: settings.passwordMinLength,
    cm_sessiontimeoutminutes: settings.sessionTimeoutMinutes,
    cm_twofactorauthenabled: settings.twoFactorAuthEnabled,
    cm_auditloginretentiondays: settings.auditLogRetentionDays,
    cm_databackupfrequency: settings.dataBackupFrequency,
  };
}

export async function getSettings(
  call: (path: string, options?: RequestInit) => Promise<{ value: DataverseSettings[] }>
): Promise<SystemSettings> {
  // Fetch the first (and typically only) settings record
  const response = await call(
    `${SETTINGS_ENTITY}?$top=1`
  );

  if (response.value && response.value.length > 0) {
    return mapDataverseSettings(response.value[0]);
  }

  // Return default settings if none exist
  return mapDataverseSettings({} as DataverseSettings);
}

export async function updateSettings(
  call: (path: string, options?: RequestInit) => Promise<void | null>,
  settingsId: string,
  settings: Partial<SystemSettings>
): Promise<void> {
  await call(`${SETTINGS_ENTITY}(${settingsId})`, {
    method: "PATCH",
    body: JSON.stringify(mapToDataverseSettings(settings)),
  });
}

export async function createSettings(
  call: (path: string, options?: RequestInit) => Promise<void | null>,
  settings: Partial<SystemSettings>
): Promise<void> {
  await call(SETTINGS_ENTITY, {
    method: "POST",
    body: JSON.stringify(mapToDataverseSettings(settings)),
  });
}

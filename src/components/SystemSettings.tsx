import { useState, useEffect, useCallback } from "react";
import { useDataverse } from "../hooks/useDataverse";
import { getSettings, updateSettings, createSettings } from "../api/settingsService";
import type { SystemSettings as Settings } from "../types/settings";

export default function SystemSettings() {
  const { call } = useDataverse();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("general");
  const [error, setError] = useState<string | null>(null);

  const createDefaultSettings = useCallback(async () => {
    try {
      const defaultSettings: Partial<Settings> = {
        organisationName: "",
        contactEmail: "",
        contactPhone: "",
        timeZone: "UTC",
        dateFormat: 100000000, // DD/MM/YYYY
        currency: "GBP",
        language: "en-GB",
        defaultCaseStatus: "Open",
        caseNumberPrefix: "CASE-",
        autoAssignmentEnabled: false,
        caseClosureApproval: false,
        defaultSLADays: 30,
        smtpServer: "",
        smtpPort: 587,
        smtpUsername: "",
        smtpPassword: "",
        emailSignature: "",
        notificationsEnabled: true,
        defaultCCEmail: "",
        maxFileUploadSizeMB: 25,
        allowedFileTypes: [".pdf", ".docx", ".xlsx"],
        documentRetentionDays: 365,
        autoFolderCreation: true,
        autoEscalationEnabled: false,
        escalationThresholdDays: 7,
        reminderIntervalDays: 3,
        autoTaskAssignment: false,
        companyLogoUrl: "",
        primaryColor: "#1e3a8a",
        secondaryColor: "#4f46e5",
        customCSS: "",
        passwordMinLength: 8,
        sessionTimeoutMinutes: 30,
        twoFactorAuthEnabled: false,
        auditLogRetentionDays: 90,
        dataBackupFrequency: 100000000, // First option (you'll need to set the correct value)
      };

      await createSettings(call, defaultSettings);

      // Refresh settings
      const response = await call("cm_systemsettingses?$top=1") as { value: Array<{ cm_systemsettingsid: string }> };
      if (response.value && response.value.length > 0) {
        const dvSettings = response.value[0];
        setSettingsId(dvSettings.cm_systemsettingsid);
        const data = await getSettings(call);
        setSettings(data);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create default settings");
    }
  }, [call]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await call("cm_systemsettingses?$top=1") as { value: Array<{ cm_systemsettingsid: string }> };

        if (response.value && response.value.length > 0) {
          const dvSettings = response.value[0];
          setSettingsId(dvSettings.cm_systemsettingsid);
          const data = await getSettings(call);
          setSettings(data);
        } else {
          // No settings exist, create default
          setError("No settings found. Creating default settings...");
          await createDefaultSettings();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load settings");
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [call, createDefaultSettings]);

  const handleSave = async () => {
    if (!settings || !settingsId) return;

    try {
      setSaving(true);
      await updateSettings(call, settingsId, settings);
      alert("Settings saved successfully");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = <K extends keyof Settings>(field: K, value: Settings[K]) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  if (loading) {
    return (
      <div className="matter-card" style={{ padding: "24px" }}>
        <p>Loading settings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="matter-card" style={{ padding: "24px" }}>
        <div className="form-error">{error}</div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="matter-card" style={{ padding: "24px" }}>
        <p>No settings found</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: "24px" }}>
      {/* Settings Navigation */}
      <div style={{ flex: "0 0 250px" }}>
        <div className="matter-card">
          <div className="card-header">
            <h3>Settings</h3>
          </div>
          <div style={{ padding: "12px 0" }}>
            {[
              { id: "general", label: "General" },
              { id: "case", label: "Case Configuration" },
              { id: "email", label: "Email & Notifications" },
              { id: "documents", label: "Document Management" },
              { id: "workflow", label: "Workflow & Automation" },
              { id: "branding", label: "Branding & UI" },
              { id: "security", label: "Security & Compliance" },
            ].map((section) => (
              <div
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                style={{
                  padding: "12px 24px",
                  cursor: "pointer",
                  backgroundColor: activeSection === section.id ? "#eef2ff" : "transparent",
                  borderLeft: activeSection === section.id ? "3px solid #1e3a8a" : "3px solid transparent",
                }}
              >
                {section.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Settings Content */}
      <div style={{ flex: 1 }}>
        <div className="matter-card">
          {/* General Settings */}
          {activeSection === "general" && (
            <>
              <div className="card-header">
                <h3>General Settings</h3>
                <span className="card-subtitle">Organisation and basic configuration</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>Organization Name</label>
                  <input
                    type="text"
                    value={settings.organisationName}
                    onChange={(e) => handleChange("organisationName", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Contact Email</label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => handleChange("contactEmail", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    value={settings.contactPhone}
                    onChange={(e) => handleChange("contactPhone", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Time Zone</label>
                  <select
                    value={settings.timeZone}
                    onChange={(e) => handleChange("timeZone", e.target.value)}
                  >
                    <option value="UTC">UTC</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="America/New_York">America/New York</option>
                    <option value="America/Los_Angeles">America/Los Angeles</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <select
                    value={settings.dateFormat}
                    onChange={(e) => handleChange("dateFormat", parseInt(e.target.value))}
                  >
                    <option value="100000000">DD/MM/YYYY</option>
                    <option value="100000002">MM/DD/YYYY</option>
                    <option value="100000003">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Currency</label>
                  <select
                    value={settings.currency}
                    onChange={(e) => handleChange("currency", e.target.value)}
                  >
                    <option value="GBP">GBP (£)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={settings.language}
                    onChange={(e) => handleChange("language", e.target.value)}
                  >
                    <option value="en-GB">English (UK)</option>
                    <option value="en-US">English (US)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Case Configuration */}
          {activeSection === "case" && (
            <>
              <div className="card-header">
                <h3>Case Configuration</h3>
                <span className="card-subtitle">Default case settings and workflows</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>Default Case Status</label>
                  <input
                    type="text"
                    value={settings.defaultCaseStatus}
                    onChange={(e) => handleChange("defaultCaseStatus", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Case Number Prefix</label>
                  <input
                    type="text"
                    value={settings.caseNumberPrefix}
                    onChange={(e) => handleChange("caseNumberPrefix", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoAssignmentEnabled}
                      onChange={(e) => handleChange("autoAssignmentEnabled", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Enable Auto-Assignment
                  </label>
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.caseClosureApproval}
                      onChange={(e) => handleChange("caseClosureApproval", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Case Closure Requires Approval
                  </label>
                </div>
                <div className="form-group">
                  <label>Default SLA (Days)</label>
                  <input
                    type="number"
                    value={settings.defaultSLADays}
                    onChange={(e) => handleChange("defaultSLADays", parseInt(e.target.value))}
                  />
                </div>
              </div>
            </>
          )}

          {/* Email & Notifications */}
          {activeSection === "email" && (
            <>
              <div className="card-header">
                <h3>Email & Notifications</h3>
                <span className="card-subtitle">SMTP and notification settings</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>SMTP Server</label>
                  <input
                    type="text"
                    value={settings.smtpServer}
                    onChange={(e) => handleChange("smtpServer", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>SMTP Port</label>
                  <input
                    type="number"
                    value={settings.smtpPort}
                    onChange={(e) => handleChange("smtpPort", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>SMTP Username</label>
                  <input
                    type="text"
                    value={settings.smtpUsername}
                    onChange={(e) => handleChange("smtpUsername", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>SMTP Password</label>
                  <input
                    type="password"
                    value={settings.smtpPassword}
                    onChange={(e) => handleChange("smtpPassword", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email Signature</label>
                  <textarea
                    value={settings.emailSignature}
                    onChange={(e) => handleChange("emailSignature", e.target.value)}
                    rows={4}
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db" }}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.notificationsEnabled}
                      onChange={(e) => handleChange("notificationsEnabled", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Enable Notifications
                  </label>
                </div>
                <div className="form-group">
                  <label>Default CC Email</label>
                  <input
                    type="email"
                    value={settings.defaultCCEmail}
                    onChange={(e) => handleChange("defaultCCEmail", e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {/* Document Management */}
          {activeSection === "documents" && (
            <>
              <div className="card-header">
                <h3>Document Management</h3>
                <span className="card-subtitle">File upload and storage settings</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>Max File Upload Size (MB)</label>
                  <input
                    type="number"
                    value={settings.maxFileUploadSizeMB}
                    onChange={(e) => handleChange("maxFileUploadSizeMB", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Allowed File Types (comma-separated)</label>
                  <input
                    type="text"
                    value={settings.allowedFileTypes.join(", ")}
                    onChange={(e) => handleChange("allowedFileTypes", e.target.value.split(",").map(s => s.trim()))}
                  />
                </div>
                <div className="form-group">
                  <label>Document Retention Period (Days)</label>
                  <input
                    type="number"
                    value={settings.documentRetentionDays}
                    onChange={(e) => handleChange("documentRetentionDays", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoFolderCreation}
                      onChange={(e) => handleChange("autoFolderCreation", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Auto-Create Folder Structure
                  </label>
                </div>
              </div>
            </>
          )}

          {/* Workflow & Automation */}
          {activeSection === "workflow" && (
            <>
              <div className="card-header">
                <h3>Workflow & Automation</h3>
                <span className="card-subtitle">Automation and escalation rules</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoEscalationEnabled}
                      onChange={(e) => handleChange("autoEscalationEnabled", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Enable Auto-Escalation
                  </label>
                </div>
                <div className="form-group">
                  <label>Escalation Threshold (Days)</label>
                  <input
                    type="number"
                    value={settings.escalationThresholdDays}
                    onChange={(e) => handleChange("escalationThresholdDays", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Reminder Interval (Days)</label>
                  <input
                    type="number"
                    value={settings.reminderIntervalDays}
                    onChange={(e) => handleChange("reminderIntervalDays", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.autoTaskAssignment}
                      onChange={(e) => handleChange("autoTaskAssignment", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Enable Auto-Task Assignment
                  </label>
                </div>
              </div>
            </>
          )}

          {/* Branding */}
          {activeSection === "branding" && (
            <>
              <div className="card-header">
                <h3>Branding & UI</h3>
                <span className="card-subtitle">Customize the look and feel</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>Company Logo URL</label>
                  <input
                    type="text"
                    value={settings.companyLogoUrl}
                    onChange={(e) => handleChange("companyLogoUrl", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Primary Color</label>
                  <input
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => handleChange("primaryColor", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Secondary Color</label>
                  <input
                    type="color"
                    value={settings.secondaryColor}
                    onChange={(e) => handleChange("secondaryColor", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Custom CSS</label>
                  <textarea
                    value={settings.customCSS}
                    onChange={(e) => handleChange("customCSS", e.target.value)}
                    rows={6}
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", fontFamily: "monospace" }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Security */}
          {activeSection === "security" && (
            <>
              <div className="card-header">
                <h3>Security & Compliance</h3>
                <span className="card-subtitle">Security policies and data retention</span>
              </div>
              <div style={{ padding: "24px" }}>
                <div className="form-group">
                  <label>Minimum Password Length</label>
                  <input
                    type="number"
                    value={settings.passwordMinLength}
                    onChange={(e) => handleChange("passwordMinLength", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Session Timeout (Minutes)</label>
                  <input
                    type="number"
                    value={settings.sessionTimeoutMinutes}
                    onChange={(e) => handleChange("sessionTimeoutMinutes", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.twoFactorAuthEnabled}
                      onChange={(e) => handleChange("twoFactorAuthEnabled", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Enable Two-Factor Authentication
                  </label>
                </div>
                <div className="form-group">
                  <label>Audit Log Retention (Days)</label>
                  <input
                    type="number"
                    value={settings.auditLogRetentionDays}
                    onChange={(e) => handleChange("auditLogRetentionDays", parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Data Backup Frequency</label>
                  <select
                    value={settings.dataBackupFrequency}
                    onChange={(e) => handleChange("dataBackupFrequency", parseInt(e.target.value))}
                  >
                    <option value="100000000">Daily</option>
                    <option value="100000001">Weekly</option>
                    <option value="100000002">Monthly</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Save Button */}
          <div style={{ padding: "0 24px 24px" }}>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

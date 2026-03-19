import { useState } from "react";
import { PowerBIEmbed } from "powerbi-client-react";
import { models } from "powerbi-client";
import Breadcrumbs from "../components/Breadcrumbs";
import "../styles/reports.css";

interface PowerBIReport {
  id: string;
  name: string;
  embedUrl: string;
  datasetId?: string;
}

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<PowerBIReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [embedConfig, setEmbedConfig] = useState<models.IReportEmbedConfiguration | null>(null);

  // Available reports configuration
  // TODO: Replace the id values with your actual Power BI Report IDs
  // Get these from the Power BI URL: https://app.powerbi.com/groups/{workspace}/reports/{REPORT-ID}/...
  const availableReports: PowerBIReport[] = [
    {
      id: "acfe992c-0f2a-4f13-83dc-eedbff307d0e",
      name: "Case Analytics",
      embedUrl: "", // Will be fetched from the API
    },
    // Add more reports as needed:
    // {
    //   id: "another-report-id",
    //   name: "Client Overview",
    //   embedUrl: "",
    // },
  ];

  // Fetch embed token from your backend API
  const fetchEmbedToken = async (reportId: string) => {
    setLoading(true);
    setError(null);

    try {
      // Local development: Azure Function runs on localhost:7071
      // Production: Replace with your deployed function URL
      const apiUrl = import.meta.env.VITE_POWERBI_API_URL || "http://localhost:7071/api/embed-token";
      const response = await fetch(`${apiUrl}?reportId=${reportId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch embed token");
      }

      const data = await response.json();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleReportSelect = async (report: PowerBIReport) => {
    setSelectedReport(report);
    const tokenData = await fetchEmbedToken(report.id);

    if (tokenData) {
      setEmbedConfig({
        type: "report",
        id: tokenData.reportId,
        embedUrl: tokenData.embedUrl,
        accessToken: tokenData.token,
        tokenType: models.TokenType.Embed,
        settings: {
          panes: {
            filters: {
              expanded: false,
              visible: true,
            },
          },
          background: models.BackgroundType.Transparent,
        },
      });
    }
  };

  return (
    <div className="reports-container">
      <Breadcrumbs
        items={[{ label: "Dashboard", path: "/" }, { label: "Reports" }]}
      />

      <div className="reports-header">
        <h1>Reports & Analytics</h1>
      </div>

      <div className="reports-content">
        <aside className="reports-sidebar">
          <h2>Available Reports</h2>
          <ul className="reports-list">
            {availableReports.map((report) => (
              <li
                key={report.id}
                className={selectedReport?.id === report.id ? "active" : ""}
                onClick={() => handleReportSelect(report)}
              >
                {report.name}
              </li>
            ))}
          </ul>
        </aside>

        <main className="reports-viewer">
          {loading && (
            <div className="reports-loading">
              <p>Loading report...</p>
            </div>
          )}

          {error && (
            <div className="reports-error">
              <p>Error: {error}</p>
            </div>
          )}

          {!selectedReport && !loading && !error && (
            <div className="reports-placeholder">
              <p>Select a report from the sidebar to view analytics</p>
            </div>
          )}

          {selectedReport && !loading && !error && embedConfig && (
            <div className="powerbi-embed-container">
              <PowerBIEmbed
                embedConfig={embedConfig}
                cssClassName="powerbi-frame"
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDataverse } from "../hooks/useDataverse";
import type { Matter } from "../types/matter";
import type { MatterActivity } from "../types/matterActivity";
import type { MatterDocument } from "../types/matterDocument";
import type { MatterPrecedent, Precedent } from "../types/precedent";
import { stageLabels, statusLabels, precedentLabels } from "../constants/matterConstants";
import "../styles/matterdetails.css";
import { generateLetterForPrecedent } from "../api/documentService";
import Modal from "../components/Modal";

export default function MatterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { call } = useDataverse();

  const [matter, setMatter] = useState<Matter | null>(null);
  const [activities, setActivities] = useState<MatterActivity[]>([]);
  const [documents, setDocuments] = useState<MatterDocument[]>([]);
  const [feeEarners, setFeeEarners] = useState<
    { cm_feeearnerid: string; cm_name: string }[]
  >([]);

  const [stage, setStage] = useState<number>(100000000);
  const [status, setStatus] = useState<number>(100000000);
  const [feeEarnerId, setFeeEarnerId] = useState<string | null>(null);

  const [linkedPrecedents, setLinkedPrecedents] = useState<MatterPrecedent[]>([]);
  const [allPrecedents, setAllPrecedents] = useState<Precedent[]>([]);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [selectedPrecedentId, setSelectedPrecedentId] = useState<string>("");
  const [linking, setLinking] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const matterResult = await call(
          `cm_matters(${id})?$select=cm_matterid,cm_name,cm_stage,cm_status,_cm_feeearner_value&$expand=cm_FeeEarner($select=cm_name)`,
        );

        const activityResult = await call(
          `cm_matteractivities?$filter=_cm_matter_value eq ${id}&$orderby=createdon desc`,
        );

        const docResult = await call(
          `cm_matterdocuments?$filter=_cm_matter_value eq ${id}&$select=cm_matterdocumentid,cm_name,createdon`,
        );

        const earners = await call(
          "cm_feeearners?$select=cm_feeearnerid,cm_name",
        );

        setMatter(matterResult);
        setActivities(activityResult.value);
        setDocuments(docResult.value);
        setFeeEarners(earners.value);

        setStage(matterResult.cm_stage);
        setStatus(matterResult.cm_status);
        setFeeEarnerId(matterResult._cm_feeearner_value ?? null);

        // Try to load precedents via navigation property
        try {
          const matterWithPrecedents = await call(
            `cm_matters(${id})?$expand=cm_Matter_cm_Precedent_cm_Precedent($select=cm_precedentid,cm_name,cm_category)`
          );

          // Convert the navigation property results to our MatterPrecedent format
          const precedentRecords = matterWithPrecedents.cm_Matter_cm_Precedent_cm_Precedent || [];
          setLinkedPrecedents(precedentRecords.map((p: Precedent) => ({
            cm_matter_cm_precedentid: p.cm_precedentid,
            _cm_matter_value: id as string,
            _cm_precedent_value: p.cm_precedentid,
            cm_Precedent: p
          })));
        } catch (precedentErr) {
          console.warn("Precedents relationship not available:", precedentErr);
          setLinkedPrecedents([]);
        }

        // Get all precedents for the link modal
        try {
          const allPrecedentsResult = await call(
            `cm_precedents?$select=cm_precedentid,cm_name,cm_category`
          );
          setAllPrecedents(allPrecedentsResult.value);
        } catch (precedentErr) {
          console.warn("Precedents table not available:", precedentErr);
          setAllPrecedents([]);
        }

      } catch (err) {
        console.error("Failed loading detail:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) load();
  }, [id, call]);

  if (loading) return <p>Loading...</p>;
  if (!matter) return <p>Not found</p>;

  const validate = () => {
    if (!feeEarnerId) return "Fee Earner is required";
    if (stage < matter.cm_stage) return "You cannot move the stage backwards";
    if (stageLabels[stage] === "Closed" && statusLabels[status] !== "Closed")
      return "Closed stage requires Closed status";

    return null;
  };

  const handleSave = async () => {
    if (!id) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    await call(`cm_matters(${id})`, {
      method: "PATCH",
      body: JSON.stringify({
        cm_stage: stage,
        cm_status: status,
        "cm_FeeEarner@odata.bind": `/cm_feeearners(${feeEarnerId})`,
      }),
    });

    await call("cm_matteractivities", {
      method: "POST",
      body: JSON.stringify({
        cm_name: "Workflow Update",
        cm_type: 100000001,
        cm_details: `Stage updated to ${stageLabels[stage]}`,
        "cm_Matter@odata.bind": `/cm_matters(${id})`,
      }),
    });

    const refreshedActivities = await call(
      `cm_matteractivities?$filter=_cm_matter_value eq ${id}&$orderby=createdon desc`,
    );

    setMatter({
      ...matter,
      cm_stage: stage,
      cm_status: status,
      _cm_feeearner_value: feeEarnerId ?? undefined,
      cm_FeeEarner: feeEarners.find(f => f.cm_feeearnerid === feeEarnerId)
        ? { cm_name: feeEarners.find(f => f.cm_feeearnerid === feeEarnerId)!.cm_name }
        : undefined,
    });

    setActivities(refreshedActivities.value);

    setIsEditing(false);
  };

  const uploadFile = async (file: File) => {
    if (!id) return;

    await call("cm_matterdocuments", {
      method: "POST",
      body: JSON.stringify({
        cm_name: file.name,
        "cm_Matter@odata.bind": `/cm_matters(${id})`,
      }),
    });

    const refreshed = await call(
      `cm_matterdocuments?$filter=_cm_matter_value eq ${id}&$select=cm_matterdocumentid,cm_name,createdon`,
    );

    setDocuments(refreshed.value);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    await uploadFile(e.target.files[0]);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!e.dataTransfer.files.length) return;
    await uploadFile(e.dataTransfer.files[0]);
  };

  const linkPrecedentToMatter = async () => {
    if (!selectedPrecedentId || !id) return;

    setLinking(true);

    try {
      // Use Associate API to link many-to-many relationship
      await call(`cm_matters(${id})/cm_Matter_cm_Precedent_cm_Precedent/$ref`, {
        method: "POST",
        body: JSON.stringify({
          "@odata.id": `https://org55148b20.crm11.dynamics.com/api/data/v9.2/cm_precedents(${selectedPrecedentId})`
        }),
      });

      // Refresh linked precedents via navigation property
      const matterWithPrecedents = await call(
        `cm_matters(${id})?$expand=cm_Matter_cm_Precedent_cm_Precedent($select=cm_precedentid,cm_name,cm_category)`
      );

      const precedentRecords = matterWithPrecedents.cm_Matter_cm_Precedent_cm_Precedent || [];
      setLinkedPrecedents(precedentRecords.map((p: Precedent) => ({
        cm_matter_cm_precedentid: p.cm_precedentid,
        _cm_matter_value: id as string,
        _cm_precedent_value: p.cm_precedentid,
        cm_Precedent: p
      })));

      setIsLinkModalOpen(false);
      setSelectedPrecedentId("");
    } catch (err) {
      console.error("Failed linking precedent:", err);
      setError("Failed to link precedent to matter");
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="matter-detail-container">
      <div className="matter-header">
        <div>
          <h1>{matter.cm_name}</h1>
          <span className="stage-badge">{stageLabels[matter.cm_stage]}</span>
        </div>
        <button className="primary-button" onClick={() => navigate("/matters")}>
          Back to Matters
        </button>
      </div>

      <div className="matter-grid">
        <div className="matter-card">
          <h3>Workflow</h3>

          {!isEditing ? (
            <>
              <p>
                <strong>Status:</strong> {statusLabels[matter.cm_status]}
              </p>
              <p>
                <strong>Fee Earner:</strong>{" "}
                {matter.cm_FeeEarner?.cm_name ?? "—"}
              </p>
              <button
                className="primary-button"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </button>
            </>
          ) : (
            <>
              {error && <div className="form-error">{error}</div>}

              <label>Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(Number(e.target.value))}
              >
                {Object.entries(stageLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <label>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(Number(e.target.value))}
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <label>Fee Earner</label>
              <select
                value={feeEarnerId ?? ""}
                onChange={(e) => setFeeEarnerId(e.target.value)}
              >
                <option value="">Select Fee Earner</option>
                {feeEarners.map((f) => (
                  <option key={f.cm_feeearnerid} value={f.cm_feeearnerid}>
                    {f.cm_name}
                  </option>
                ))}
              </select>

              <div className="edit-actions">
                <button
                  className="secondary-button"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button className="primary-button" onClick={handleSave}>
                  Save
                </button>
              </div>
            </>
          )}
        </div>

        <div className="matter-card">
          <h3>Activity</h3>
          {activities.length === 0 && (
            <p className="activity-empty">No activity recorded yet.</p>
          )}
          {activities.map((a) => (
            <div key={a.cm_matteractivityid} className="activity-item">
              <div className="activity-dot" />
              <div className="activity-content">
                <div className="activity-title">{a.cm_details}</div>
                <div className="activity-time">
                  {new Date(a.createdon).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="matter-card">
          <h3>Documents</h3>

          <div
            className={`drop-zone ${isDragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <p>Drag & drop documents here</p>
            <p className="drop-subtext">or click to upload</p>
            <input type="file" className="file-input" onChange={handleUpload} />
          </div>

          {documents.length > 0 && <div className="documents-divider" />}

          {documents.length === 0 && (
            <p className="empty-state">No documents uploaded.</p>
          )}

          {documents.map((doc) => (
            <div key={doc.cm_matterdocumentid} className="document-item">
              <div className="document-name">{doc.cm_name}</div>
              <div className="document-meta">
                {new Date(doc.createdon).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        <div className="matter-card">
          <div className="card-header">
            <h3>Precedents</h3>
            <span className="card-subtitle">
              Generate documents from approved templates
            </span>
          </div>

          <button
            className="primary-button"
            style={{ marginBottom: "1rem" }}
            onClick={() => setIsLinkModalOpen(true)}
          >
            Link Precedent
          </button>

          {linkedPrecedents.length === 0 && (
            <p className="empty-state">No precedents linked to this matter.</p>
          )}

          <div className="precedent-list">
            {linkedPrecedents.map((mp) => {
              const precedent = mp.cm_Precedent;
              if (!precedent) return null;

              return (
                <div key={mp.cm_matter_cm_precedentid} className="precedent-item">
                  <div className="precedent-left">
                    <div className="precedent-icon">📄</div>
                    <div className="precedent-info">
                      <span className="precedent-name">{precedent.cm_name}</span>
                      {precedent.cm_category !== undefined &&
                        precedentLabels[precedent.cm_category] && (
                          <span className="precedent-category">
                            {precedentLabels[precedent.cm_category]}
                          </span>
                        )}
                    </div>
                  </div>

                  <button
                    className="primary-button"
                    onClick={async () => {
                      try {
                        const documentDescription = window.prompt(
                          "Enter a document description for the download name:",
                          precedent.cm_name
                        );
                        if (documentDescription === null) return;

                        const fullMatter = await call(
                          `cm_matters(${id})?$select=cm_matterid,cm_name,cm_stage,cm_status,cm_opendate&$expand=cm_FeeEarner($select=cm_name),cm_Client($select=cm_name)`,
                        );
                        await generateLetterForPrecedent(
                          fullMatter,
                          precedent,
                          undefined,
                          documentDescription
                        );

                        // Log success activity
                        await call("cm_matteractivities", {
                          method: "POST",
                          body: JSON.stringify({
                            cm_name: "Document Generated",
                            cm_type: 100000002,
                            cm_details: `Generated document from ${precedent.cm_name}`,
                            "cm_Matter@odata.bind": `/cm_matters(${id})`,
                          }),
                        });

                        const refreshedActivities = await call(
                          `cm_matteractivities?$filter=_cm_matter_value eq ${id}&$orderby=createdon desc`
                        );
                        setActivities(refreshedActivities.value);
                      } catch (err) {
                        const errorMessage = err instanceof Error ? err.message : 'Failed to generate document';
                        setError(errorMessage);
                        console.error('Generate letter failed:', err);
                      }
                    }}
                  >
                    Generate Letter
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isLinkModalOpen && (
        <Modal title="Link Precedent to Matter" onClose={() => setIsLinkModalOpen(false)}>
          <select
            value={selectedPrecedentId}
            onChange={(e) => setSelectedPrecedentId(e.target.value)}
          >
            <option value="">Select a Precedent</option>
            {allPrecedents
              .filter(
                (p) =>
                  !linkedPrecedents.some(
                    (lp) => lp.cm_Precedent?.cm_precedentid === p.cm_precedentid
                  )
              )
              .map((p) => (
                <option key={p.cm_precedentid} value={p.cm_precedentid}>
                  {p.cm_name}
                  {p.cm_category !== undefined && precedentLabels[p.cm_category]
                    ? ` (${precedentLabels[p.cm_category]})`
                    : ""}
                </option>
              ))}
          </select>

          <button
            className="primary-button"
            onClick={linkPrecedentToMatter}
            disabled={!selectedPrecedentId || linking}
          >
            {linking ? "Linking..." : "Link Precedent"}
          </button>
        </Modal>
      )}
    </div>
  );
}

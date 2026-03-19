import { useState, useEffect } from "react";
import { useDataverse } from "../hooks/useDataverse";
import type { FeeEarner, Team } from "../types/team";
import {
  getFeeEarners,
  getTeams,
  assignFeeEarnerToTeam,
  removeFeeEarnerFromTeam,
} from "../api/teamService";
import "../styles/teams.css";

const FEE_EARNERS_ENTITY = "cm_feeearners";

export default function FeeEarnerManagement() {
  const { call } = useDataverse();
  const [feeEarners, setFeeEarners] = useState<FeeEarner[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFeeEarner, setEditingFeeEarner] = useState<FeeEarner | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    loadData();
  }, [call]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [feeEarnersData, teamsData] = await Promise.all([
        getFeeEarners(call),
        getTeams(call),
      ]);
      setFeeEarners(feeEarnersData);
      setTeams(teamsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
      console.error("Error loading fee earner data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFeeEarner = () => {
    setEditingFeeEarner(null);
    setIsModalOpen(true);
  };

  const handleEditFeeEarner = (feeEarner: FeeEarner) => {
    setEditingFeeEarner(feeEarner);
    setIsModalOpen(true);
  };

  const handleSaveFeeEarner = async (feeEarnerData: Partial<FeeEarner>) => {
    try {
      if (editingFeeEarner) {
        // Update existing fee earner
        await call(`${FEE_EARNERS_ENTITY}(${editingFeeEarner.cm_feeearnerid})`, {
          method: "PATCH",
          body: JSON.stringify({
            cm_name: feeEarnerData.cm_name,
            cm_email: feeEarnerData.cm_email,
          }),
        });

        // Update team assignment if changed
        if (feeEarnerData._cm_team_value !== editingFeeEarner._cm_team_value) {
          if (feeEarnerData._cm_team_value) {
            await assignFeeEarnerToTeam(
              call,
              editingFeeEarner.cm_feeearnerid,
              feeEarnerData._cm_team_value
            );
          } else {
            await removeFeeEarnerFromTeam(call, editingFeeEarner.cm_feeearnerid);
          }
        }
      } else {
        // Create new fee earner
        const createData: any = {
          cm_name: feeEarnerData.cm_name,
          cm_email: feeEarnerData.cm_email,
        };

        // Add team assignment if selected
        if (feeEarnerData._cm_team_value) {
          createData["cm_Team@odata.bind"] = `/cm_teams(${feeEarnerData._cm_team_value})`;
        }

        await call(FEE_EARNERS_ENTITY, {
          method: "POST",
          body: JSON.stringify(createData),
        });
      }

      await loadData();
      setIsModalOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save fee earner");
    }
  };

  const handleDeleteFeeEarner = async (feeEarnerId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this fee earner? This action cannot be undone."
      )
    ) {
      try {
        await call(`${FEE_EARNERS_ENTITY}(${feeEarnerId})`, {
          method: "DELETE",
        });
        await loadData();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete fee earner");
      }
    }
  };

  const filteredFeeEarners = feeEarners.filter(
    (fe) =>
      fe.cm_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fe.cm_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredFeeEarners.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const paginatedFeeEarners = filteredFeeEarners.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  if (loading) {
    return (
      <div className="matter-card">
        <p>Loading fee earners...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="matter-card">
        <div className="form-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="fee-earner-management">
      <div className="matter-card">
        <div className="card-header">
          <h3>Fee Earner Management</h3>
          <span className="card-subtitle">
            Manage fee earners and their team assignments
          </span>
        </div>

        <div className="card-actions">
          <input
            type="text"
            placeholder="Search fee earners..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button onClick={handleCreateFeeEarner} className="btn-primary">
            Add Fee Earner
          </button>
        </div>

        {filteredFeeEarners.length === 0 ? (
          <div className="empty-state">
            {searchTerm ? "No fee earners found" : "No fee earners created yet"}
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Team</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFeeEarners.map((feeEarner) => (
                  <tr key={feeEarner.cm_feeearnerid}>
                    <td>{feeEarner.cm_name}</td>
                    <td>{feeEarner.cm_email || "—"}</td>
                    <td>
                      {feeEarner.cm_Team ? (
                        <span className="badge badge-team">
                          {feeEarner.cm_Team.cm_name}
                        </span>
                      ) : (
                        <span className="text-muted">No team</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleEditFeeEarner(feeEarner)}
                        className="btn-icon"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() =>
                          handleDeleteFeeEarner(feeEarner.cm_feeearnerid)
                        }
                        className="btn-icon btn-danger"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {filteredFeeEarners.length > recordsPerPage && (
              <div className="pagination">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {totalPages} ({filteredFeeEarners.length}{" "}
                  total)
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {isModalOpen && (
        <FeeEarnerModal
          feeEarner={editingFeeEarner}
          teams={teams}
          onSave={handleSaveFeeEarner}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

// Fee Earner Modal Component
interface FeeEarnerModalProps {
  feeEarner: FeeEarner | null;
  teams: Team[];
  onSave: (feeEarner: Partial<FeeEarner>) => void;
  onClose: () => void;
}

function FeeEarnerModal({
  feeEarner,
  teams,
  onSave,
  onClose,
}: FeeEarnerModalProps) {
  const [formData, setFormData] = useState({
    cm_name: feeEarner?.cm_name || "",
    cm_email: feeEarner?.cm_email || "",
    _cm_team_value: feeEarner?._cm_team_value || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{feeEarner ? "Edit Fee Earner" : "Add New Fee Earner"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.cm_name}
              onChange={(e) =>
                setFormData({ ...formData, cm_name: e.target.value })
              }
              placeholder="e.g., John Smith"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.cm_email}
              onChange={(e) =>
                setFormData({ ...formData, cm_email: e.target.value })
              }
              placeholder="john.smith@example.com"
            />
          </div>

          <div className="form-group">
            <label>Team</label>
            <select
              value={formData._cm_team_value}
              onChange={(e) =>
                setFormData({ ...formData, _cm_team_value: e.target.value })
              }
            >
              <option value="">No team</option>
              {teams.map((team) => (
                <option key={team.cm_teamid} value={team.cm_teamid}>
                  {team.cm_name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {feeEarner ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

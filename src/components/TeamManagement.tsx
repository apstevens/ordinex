import { useState, useEffect } from "react";
import { useDataverse } from "../hooks/useDataverse";
import type { Team, FeeEarner } from "../types/team";
import {
  getTeams,
  createTeam,
  updateTeam,
  deleteTeam,
  getFeeEarners,
  assignFeeEarnerToTeam,
  removeFeeEarnerFromTeam,
} from "../api/teamService";
import "../styles/teams.css";

export default function TeamManagement() {
  const { call } = useDataverse();
  const [teams, setTeams] = useState<Team[]>([]);
  const [feeEarners, setFeeEarners] = useState<FeeEarner[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  useEffect(() => {
    loadData();
  }, [call]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teamsData, feeEarnersData] = await Promise.all([
        getTeams(call),
        getFeeEarners(call),
      ]);
      setTeams(teamsData);
      setFeeEarners(feeEarnersData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
      console.error("Error loading team data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = () => {
    setEditingTeam(null);
    setIsTeamModalOpen(true);
  };

  const handleEditTeam = (team: Team) => {
    setEditingTeam(team);
    setIsTeamModalOpen(true);
  };

  const handleSaveTeam = async (teamData: Partial<Team>) => {
    try {
      if (editingTeam) {
        await updateTeam(call, editingTeam.cm_teamid, teamData);
      } else {
        await createTeam(call, teamData);
      }
      await loadData();
      setIsTeamModalOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save team");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this team? All fee earners will be unassigned."
      )
    ) {
      try {
        await deleteTeam(call, teamId);
        await loadData();
        if (selectedTeam?.cm_teamid === teamId) {
          setSelectedTeam(null);
        }
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete team");
      }
    }
  };

  const handleAssignFeeEarners = (team: Team) => {
    setSelectedTeam(team);
    setIsAssignModalOpen(true);
  };

  const handleToggleFeeEarner = async (feeEarnerId: string, isAssigned: boolean) => {
    if (!selectedTeam) return;

    try {
      if (isAssigned) {
        await removeFeeEarnerFromTeam(call, feeEarnerId);
      } else {
        await assignFeeEarnerToTeam(call, feeEarnerId, selectedTeam.cm_teamid);
      }
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update assignment");
    }
  };

  const getTeamMembers = (teamId: string) => {
    return feeEarners.filter((fe) => fe._cm_team_value === teamId);
  };

  if (loading) {
    return (
      <div className="matter-card">
        <p>Loading teams...</p>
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
    <div className="team-management">
      <div className="matter-card">
        <div className="card-header">
          <h3>Team Management</h3>
          <span className="card-subtitle">
            Manage teams and assign fee earners
          </span>
        </div>

        <div className="card-actions">
          <button onClick={handleCreateTeam} className="btn-primary">
            Create Team
          </button>
        </div>

        {teams.length === 0 ? (
          <div className="empty-state">No teams created yet</div>
        ) : (
          <div className="teams-grid">
            {teams.map((team) => {
              const members = getTeamMembers(team.cm_teamid);
              return (
                <div key={team.cm_teamid} className="team-card">
                  <div className="team-card-header">
                    <div>
                      <h4>{team.cm_name}</h4>
                      {team.cm_description && (
                        <p className="team-description">{team.cm_description}</p>
                      )}
                    </div>
                    <div className="team-actions">
                      <button
                        onClick={() => handleEditTeam(team)}
                        className="btn-icon"
                        title="Edit Team"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteTeam(team.cm_teamid)}
                        className="btn-icon btn-danger"
                        title="Delete Team"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="team-members">
                    <div className="team-members-header">
                      <strong>Members ({members.length})</strong>
                      <button
                        onClick={() => handleAssignFeeEarners(team)}
                        className="btn-secondary btn-sm"
                      >
                        Manage
                      </button>
                    </div>
                    {members.length === 0 ? (
                      <p className="text-muted">No members assigned</p>
                    ) : (
                      <ul className="member-list">
                        {members.slice(0, 3).map((member) => (
                          <li key={member.cm_feeearnerid}>{member.cm_name}</li>
                        ))}
                        {members.length > 3 && (
                          <li className="text-muted">
                            +{members.length - 3} more...
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isTeamModalOpen && (
        <TeamModal
          team={editingTeam}
          onSave={handleSaveTeam}
          onClose={() => setIsTeamModalOpen(false)}
        />
      )}

      {isAssignModalOpen && selectedTeam && (
        <AssignFeeEarnersModal
          team={selectedTeam}
          feeEarners={feeEarners}
          onToggle={handleToggleFeeEarner}
          onClose={() => setIsAssignModalOpen(false)}
        />
      )}
    </div>
  );
}

// Team Modal Component
interface TeamModalProps {
  team: Team | null;
  onSave: (team: Partial<Team>) => void;
  onClose: () => void;
}

function TeamModal({ team, onSave, onClose }: TeamModalProps) {
  const [formData, setFormData] = useState({
    cm_name: team?.cm_name || "",
    cm_description: team?.cm_description || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{team ? "Edit Team" : "Create New Team"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Team Name *</label>
            <input
              type="text"
              value={formData.cm_name}
              onChange={(e) =>
                setFormData({ ...formData, cm_name: e.target.value })
              }
              placeholder="e.g., Corporate Team, Litigation Team"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.cm_description}
              onChange={(e) =>
                setFormData({ ...formData, cm_description: e.target.value })
              }
              placeholder="Brief description of the team's focus area"
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {team ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Assign Fee Earners Modal
interface AssignFeeEarnersModalProps {
  team: Team;
  feeEarners: FeeEarner[];
  onToggle: (feeEarnerId: string, isAssigned: boolean) => void;
  onClose: () => void;
}

function AssignFeeEarnersModal({
  team,
  feeEarners,
  onToggle,
  onClose,
}: AssignFeeEarnersModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFeeEarners = feeEarners.filter((fe) =>
    fe.cm_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const assignedCount = feeEarners.filter(
    (fe) => fe._cm_team_value === team.cm_teamid
  ).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-large"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Manage Team Members - {team.cm_name}</h2>
        <p className="text-muted">
          {assignedCount} of {feeEarners.length} fee earners assigned
        </p>

        <div className="form-group">
          <input
            type="text"
            placeholder="Search fee earners..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="fee-earner-list">
          {filteredFeeEarners.length === 0 ? (
            <p className="text-muted">No fee earners found</p>
          ) : (
            filteredFeeEarners.map((feeEarner) => {
              const isAssigned = feeEarner._cm_team_value === team.cm_teamid;
              const inOtherTeam =
                feeEarner._cm_team_value && !isAssigned;

              return (
                <div key={feeEarner.cm_feeearnerid} className="fee-earner-item">
                  <div>
                    <div className="fee-earner-name">{feeEarner.cm_name}</div>
                    {feeEarner.cm_email && (
                      <div className="fee-earner-email">{feeEarner.cm_email}</div>
                    )}
                    {inOtherTeam && feeEarner.cm_Team && (
                      <div className="fee-earner-team">
                        Currently in: {feeEarner.cm_Team.cm_name}
                      </div>
                    )}
                  </div>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={isAssigned}
                      onChange={() =>
                        onToggle(feeEarner.cm_feeearnerid, isAssigned)
                      }
                    />
                    <span>{isAssigned ? "Assigned" : "Assign"}</span>
                  </label>
                </div>
              );
            })
          )}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="btn-primary">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

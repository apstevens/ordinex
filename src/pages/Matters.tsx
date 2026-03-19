import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { useDataverse } from "../hooks/useDataverse";
import { type Matter } from "../types/matter";
import { stageLabels, statusLabels } from "../constants/matterConstants";
import Modal from "../components/Modal";
import "../styles/matters.css";

export default function Matters() {
  const { call } = useDataverse();
  const { accounts } = useMsal();

  const navigate = useNavigate();

  const [matters, setMatters] = useState<Matter[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newMatterName, setNewMatterName] = useState("");
  const [stage, setStage] = useState<number>(100000000);
  const [status, setStatus] = useState<number>(100000000);

  const [feeEarners, setFeeEarners] = useState<
    { cm_feeearnerid: string; cm_name: string; _cm_team_value?: string }[]
  >([]);

  const [feeEarnerId, setFeeEarnerId] = useState<string | null>(null);

  const [teams, setTeams] = useState<
    { cm_teamid: string; cm_name: string }[]
  >([]);

  const [teamId, setTeamId] = useState<string | null>(null);
  const [selectedFeeEarnerTeam, setSelectedFeeEarnerTeam] = useState<string>("");

  const [clients, setClients] = useState<
    { cm_clientid: string; cm_name: string }[]
  >([]);

  const [clientId, setClientId] = useState<string | null>(null);


  useEffect(() => {
    const loadData = async () => {
      try {
        // Get current user's email from MSAL account
        const userEmail = accounts[0]?.username;

        // Get current user's fee earner record and team
        let userTeamId: string | null = null;

        if (userEmail) {
          try {
            const currentFeeEarner = await call(
              `cm_feeearners?$filter=cm_email eq '${userEmail}'&$select=cm_feeearnerid,_cm_team_value&$expand=cm_Team($select=cm_name)`
            );
            if (currentFeeEarner.value && currentFeeEarner.value.length > 0) {
              userTeamId = currentFeeEarner.value[0]._cm_team_value || null;
            }
          } catch {
            console.log("User is not a fee earner or no team assigned");
          }
        }

        // Build matters query with team filter if user has a team
        let mattersQuery =
          "cm_matters?$select=cm_matterid,cm_name,cm_stage,cm_status,cm_opendate" +
          "&$expand=cm_FeeEarner($select=cm_name)," +
          "cm_Team($select=cm_name)," +
          "cm_Client($select=cm_name)," +
          "cm_Supervisor($select=cm_name)";

        if (userTeamId) {
          mattersQuery += `&$filter=_cm_team_value eq ${userTeamId}`;
        }

        const data = await call(mattersQuery);
        console.log(data);
        setMatters(data.value);

        const earners = await call(
          "cm_feeearners?$select=cm_feeearnerid,cm_name,_cm_team_value&$expand=cm_Team($select=cm_name)",
        );
        setFeeEarners(earners.value);

        const teamsData = await call(
          "cm_teams?$select=cm_teamid,cm_name",
        );
        setTeams(teamsData.value);

        const clientsData = await call(
          "cm_clients?$select=cm_clientid,cm_name",
        );
        setClients(clientsData.value);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [call, accounts]);

  const createMatter = async () => {
    if (!newMatterName.trim()) return;

    setCreating(true);

    try {
      await call("cm_matters", {
        method: "POST",
        body: JSON.stringify({
          cm_name: newMatterName,
          cm_stage: stage,
          cm_status: status,

          ...(clientId && {
            "cm_Client@odata.bind": `/cm_clients(${clientId})`,
          }),

          ...(feeEarnerId && {
            "cm_FeeEarner@odata.bind": `/cm_feeearners(${feeEarnerId})`,
          }),

          ...(teamId && {
            "cm_Team@odata.bind": `/cm_teams(${teamId})`,
          }),

        }),
      });

      const refreshed = await call(
        "cm_matters?$select=cm_matterid,cm_name,cm_stage,cm_status,cm_opendate" +
          "&$expand=cm_FeeEarner($select=cm_name)," +
          "cm_Team($select=cm_name)," +
          "cm_Client($select=cm_name)," +
          "cm_Supervisor($select=cm_name)",
      );

      setMatters(refreshed.value);
      setIsModalOpen(false);
      setNewMatterName("");
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="matters-container">
      <div className="matters-header">
        <h1>Matters</h1>
        <button className="primary-button" onClick={() => setIsModalOpen(true)}>
          New Matter
        </button>
      </div>

      {loading && <p>Loading matters...</p>}

      {!loading && (
        <table className="matters-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Matter</th>
              <th>Stage</th>
              <th>Status</th>
              <th>Fee Earner</th>
              <th>Team</th>
            </tr>
          </thead>
          <tbody>
            {matters.map((m) => (
              <tr
                key={m.cm_matterid}
                onClick={() => navigate(`/matters/${m.cm_matterid}`)}
                style={{ cursor: "pointer" }}
              >
                <td>{m.cm_Client?.cm_name}</td>
                <td>{m.cm_name}</td>
                <td>{stageLabels[m.cm_stage] ?? m.cm_stage}</td>
                <td>{statusLabels[m.cm_status] ?? m.cm_status}</td>
                <td>{m.cm_FeeEarner?.cm_name}</td>
                <td>{m.cm_Team?.cm_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {isModalOpen && (
        <Modal title="Create Matter" onClose={() => setIsModalOpen(false)}>
          <select onChange={(e) => setClientId(e.target.value)}>
            <option value="">Select Client</option>
            {clients.map((c) => (
              <option key={c.cm_clientid} value={c.cm_clientid}>
                {c.cm_name}
              </option>
            ))}
          </select>

          <input
            placeholder="Matter name"
            value={newMatterName}
            onChange={(e) => setNewMatterName(e.target.value)}
          />

          <select
            value={stage}
            onChange={(e) => setStage(Number(e.target.value))}
          >
            <option value={100000000}>New</option>
            <option value={100000001}>Conflict Review</option>
            <option value={100000002}>Active</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(Number(e.target.value))}
          >
            <option value={100000000}>Active</option>
            <option value={100000001}>On Hold</option>
            <option value={100000002}>Closed</option>
          </select>

          <select
            onChange={(e) => {
              const selectedId = e.target.value;
              setFeeEarnerId(selectedId);

              // Auto-populate team based on selected fee earner
              const selectedFeeEarner = feeEarners.find(
                (f) => f.cm_feeearnerid === selectedId,
              );
              if (selectedFeeEarner?._cm_team_value) {
                setTeamId(selectedFeeEarner._cm_team_value);
                const team = teams.find(
                  (t) => t.cm_teamid === selectedFeeEarner._cm_team_value,
                );
                setSelectedFeeEarnerTeam(team?.cm_name || "");
              } else {
                setTeamId(null);
                setSelectedFeeEarnerTeam("");
              }
            }}
          >
            <option value="">Select Fee Earner</option>
            {feeEarners.map((f) => (
              <option key={f.cm_feeearnerid} value={f.cm_feeearnerid}>
                {f.cm_name}
              </option>
            ))}
          </select>

          <div className="team-display">
            <label>Team</label>
            <input
              type="text"
              value={selectedFeeEarnerTeam}
              readOnly
              placeholder="Auto-populates from Fee Earner"
            />
          </div>

          <button className="primary-button" onClick={createMatter}>
            {creating ? "Creating..." : "Create"}
          </button>
        </Modal>
      )}
    </div>
  );
}

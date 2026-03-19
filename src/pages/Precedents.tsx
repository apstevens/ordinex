import { useEffect, useState } from "react";
import Breadcrumbs from "../components/Breadcrumbs";
import { precedentLabels } from "../constants/matterConstants";
import { useDataverse } from "../hooks/useDataverse";
import type { Precedent } from "../types/precedent";
import Modal from "../components/Modal";
import "../styles/matters.css";

export default function Precedents() {
  const { call } = useDataverse();
  const [loading, setLoading] = useState(true);
  const [precedents, setPrecedents] = useState<Precedent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newPrecedentName, setNewPrecedentName] = useState("");
  const [category, setCategory] = useState<number>(100000000);
  const [description, setDescription] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const precedentResult = await call(
          `cm_precedents?$select=cm_precedentid,cm_name,cm_category,cm_description,createdon&$orderby=createdon desc`
        );

        setPrecedents(precedentResult.value);
      } catch (err) {
        console.error("Failed loading precedents:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [call]);

  const createPrecedent = async () => {
    if (!newPrecedentName.trim()) return;

    setCreating(true);

    try {
      await call("cm_precedents", {
        method: "POST",
        body: JSON.stringify({
          cm_name: newPrecedentName,
          cm_category: category,
          cm_description: description || undefined,
        }),
      });

      const refreshed = await call(
        `cm_precedents?$select=cm_precedentid,cm_name,cm_category,cm_description,createdon&$orderby=createdon desc`
      );

      setPrecedents(refreshed.value);
      setIsModalOpen(false);
      setNewPrecedentName("");
      setDescription("");
      setCategory(100000000);
    } catch (err) {
      console.error("Failed creating precedent:", err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="matters-container">
      <Breadcrumbs
        items={[{ label: "Dashboard", path: "/" }, { label: "Precedents" }]}
      />

      <div className="matters-header">
        <h1>Precedents</h1>
        <button className="primary-button" onClick={() => setIsModalOpen(true)}>
          New Precedent
        </button>
      </div>

      <table className="matters-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {precedents.map((p) => (
            <tr key={p.cm_precedentid}>
              <td>{p.cm_name}</td>
              <td>{p.cm_category !== undefined ? precedentLabels[p.cm_category] : "—"}</td>
              <td>{p.cm_description || "—"}</td>
              <td>
                {p.createdon
                  ? new Date(p.createdon).toLocaleDateString()
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {precedents.length === 0 && (
        <p style={{ textAlign: "center", marginTop: "2rem", color: "#666" }}>
          No precedents available. Create one to get started.
        </p>
      )}

      {isModalOpen && (
        <Modal title="Create Precedent" onClose={() => setIsModalOpen(false)}>
          <input
            placeholder="Precedent name"
            value={newPrecedentName}
            onChange={(e) => setNewPrecedentName(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(Number(e.target.value))}
          >
            {Object.entries(precedentLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />

          <button className="primary-button" onClick={createPrecedent}>
            {creating ? "Creating..." : "Create"}
          </button>
        </Modal>
      )}
    </div>
  );
}

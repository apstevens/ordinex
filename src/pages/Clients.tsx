import Breadcrumbs from "../components/Breadcrumbs";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDataverse } from "../hooks/useDataverse";
import type { Client } from "../types/client";
import { clientTypeLabels } from "../constants/clientConstants";
import Modal from "../components/Modal";
import "../styles/matters.css";

export default function Clients() {
  const { call } = useDataverse();
  const navigate = useNavigate();

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [newClientName, setNewClientName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [clientType, setClientType] = useState<number>(100000000);

  useEffect(() => {
    const loadData = async () => {
      try {
        const clientsQuery =
          "cm_clients?$select=cm_clientid,cm_name,cm_phone,cm_address,cm_primarycontactemail,cm_clienttype";

        const data = await call(clientsQuery);
        console.log(data);
        setClients(data.value);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [call]);

  const createClient = async () => {
    if (!newClientName.trim()) return;

    setCreating(true);

    try {
      await call("cm_clients", {
        method: "POST",
        body: JSON.stringify({
          cm_name: newClientName,
          cm_address: address,
          cm_phone: phone,
          cm_primarycontactemail: email,
          cm_clienttype: clientType,
        }),
      });

      const refreshed = await call(
        "cm_clients?$select=cm_clientid,cm_name,cm_phone,cm_address,cm_primarycontactemail,cm_clienttype"
      );

      setClients(refreshed.value);
      setIsModalOpen(false);

      // Reset form
      setNewClientName("");
      setAddress("");
      setPhone("");
      setEmail("");
      setClientType(100000000);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="matters-container">
      <Breadcrumbs
        items={[{ label: "Dashboard", path: "/" }, { label: "Clients" }]}
      />
      <div className="matters-header">
        <h1>Clients</h1>
        <button className="primary-button" onClick={() => setIsModalOpen(true)}>
          New Client
        </button>
      </div>

      {loading && <p>Loading clients...</p>}

      {!loading && (
        <table className="matters-table">
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Address</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr
                key={client.cm_clientid}
                onClick={() => navigate(`/clients/${client.cm_clientid}`)}
                style={{ cursor: "pointer" }}
              >
                <td>{client.cm_name}</td>
                <td>{client.cm_address || "-"}</td>
                <td>{client.cm_phone || "-"}</td>
                <td>{client.cm_primarycontactemail || "-"}</td>
                <td>
                  {client.cm_clienttype !== undefined
                    ? clientTypeLabels[client.cm_clienttype] ?? client.cm_clienttype
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {isModalOpen && (
        <Modal title="Create Client" onClose={() => setIsModalOpen(false)}>
          <input
            placeholder="Client name"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
          />

          <input
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            placeholder="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <select
            value={clientType}
            onChange={(e) => setClientType(Number(e.target.value))}
          >
            <option value={100000000}>Individual</option>
            <option value={100000001}>Business</option>
          </select>

          <button className="primary-button" onClick={createClient}>
            {creating ? "Creating..." : "Create"}
          </button>
        </Modal>
      )}
    </div>
  );
}

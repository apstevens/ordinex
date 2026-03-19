import Breadcrumbs from "../components/Breadcrumbs";
import type { User } from "../types/users";
import { useState, useEffect } from "react";
import { useDataverse } from "../hooks/useDataverse";
import { getUsers, updateUser, deleteUser } from "../api/userService";
import RolePermissionManager from "../components/RolePermissionManager";
import SystemSettings from "../components/SystemSettings";
import TeamManagement from "../components/TeamManagement";
import FeeEarnerManagement from "../components/FeeEarnerManagement";
import "../styles/admin.css";

type TabType = "users" | "roles" | "feeearners" | "teams" | "settings";

export default function Admin() {
  const { call } = useDataverse();
  const [activeTab, setActiveTab] = useState<TabType>("users");
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 6;

  // Fetch users from Dataverse
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await getUsers(call);
        setUsers(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load users");
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [call]);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleAddUser = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to disable this user?")) {
      try {
        await deleteUser(call, userId);
        setUsers(users.filter((u) => u.id !== userId));
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete user");
      }
    }
  };

  const handleSaveUser = async (userData: Partial<User>) => {
    try {
      if (editingUser) {
        // Update existing user
        await updateUser(call, editingUser.id, userData);
        setUsers(
          users.map((u) =>
            u.id === editingUser.id ? { ...u, ...userData } : u
          )
        );
      } else {
        // Note: Creating new users in Dataverse typically requires admin center
        alert(
          "Creating users must be done through Dynamics 365 Admin Center"
        );
      }
      setIsModalOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save user");
    }
  };

  return (
    <div className="admin-container">
      <Breadcrumbs
        items={[{ label: "Dashboard", path: "/" }, { label: "Admin" }]}
      />

      <h1>Admin</h1>

      {/* Tab Navigation */}
      <div className="admin-tabs" style={{ marginBottom: "24px" }}>
        <button
          onClick={() => setActiveTab("users")}
          className={activeTab === "users" ? "tab-active" : "tab-inactive"}
        >
          User Management
        </button>
        <button
          onClick={() => setActiveTab("roles")}
          className={activeTab === "roles" ? "tab-active" : "tab-inactive"}
        >
          Roles & Permissions
        </button>
        <button
          onClick={() => setActiveTab("feeearners")}
          className={activeTab === "feeearners" ? "tab-active" : "tab-inactive"}
        >
          Fee Earners
        </button>
        <button
          onClick={() => setActiveTab("teams")}
          className={activeTab === "teams" ? "tab-active" : "tab-inactive"}
        >
          Teams
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={activeTab === "settings" ? "tab-active" : "tab-inactive"}
        >
          System Settings
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === "users" && (
        <>
          {loading ? (
            <div className="matter-card">
              <p>Loading users...</p>
            </div>
          ) : error ? (
            <div className="matter-card">
              <div className="form-error">{error}</div>
            </div>
          ) : (
            <div className="matter-card">
              <div className="card-header">
                <h3>User Management</h3>
                <span className="card-subtitle">
                  Manage users and their roles
                </span>
              </div>

              <div className="card-actions">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button onClick={handleAddUser} className="btn-primary">
                  Add User
                </button>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span
                          className={`badge badge-${user.role.toLowerCase()}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge status-${user.status.toLowerCase()}`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td>{user.createdAt}</td>
                      <td>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="btn-icon"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="btn-icon btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <div className="empty-state">No users found</div>
              )}

              {/* Pagination */}
              {filteredUsers.length > recordsPerPage && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {totalPages} ({filteredUsers.length}{" "}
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
            </div>
          )}

          {isModalOpen && (
            <UserModal
              user={editingUser}
              onSave={handleSaveUser}
              onClose={() => setIsModalOpen(false)}
            />
          )}
        </>
      )}

      {/* Roles Tab */}
      {activeTab === "roles" && <RolePermissionManager />}

      {/* Fee Earners Tab */}
      {activeTab === "feeearners" && <FeeEarnerManagement />}

      {/* Teams Tab */}
      {activeTab === "teams" && <TeamManagement />}

      {/* System Settings Tab */}
      {activeTab === "settings" && <SystemSettings />}
    </div>
  );
}

// User Modal Component
interface UserModalProps {
  user: User | null;
  onSave: (user: Partial<User>) => void;
  onClose: () => void;
}

function UserModal({ user, onSave, onClose }: UserModalProps) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "User",
    status: user?.status || "Active",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{user ? "Edit User" : "Add New User"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  role: e.target.value as User["role"],
                })
              }
            >
              <option value="User">User</option>
              <option value="Case Manager">Case Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as User["status"],
                })
              }
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {user ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
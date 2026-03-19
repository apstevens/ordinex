import { useState, useEffect } from "react";
import { useDataverse } from "../hooks/useDataverse";
import {
  getRoles,
  getUsersByRole,
  assignRoleToUser,
  removeRoleFromUser,
  type Role,
} from "../api/roleService";
import { getUsers, type User } from "../api/userService";

export default function RolePermissionManager() {
  const { call } = useDataverse();
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [roleUsers, setRoleUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 6;

  // Fetch all roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoading(true);
        const data = await getRoles(call);
        setRoles(data);
      } catch (err) {
        console.error("Error fetching roles:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, [call]);

  // Fetch users for selected role
  useEffect(() => {
    if (selectedRole) {
      const fetchRoleUsers = async () => {
        try {
          const users = await getUsersByRole(call, selectedRole.id);
          setRoleUsers(users);
        } catch (err) {
          console.error("Error fetching role users:", err);
        }
      };

      fetchRoleUsers();
    }
  }, [selectedRole, call]);

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setCurrentPage(1); // Reset to page 1 when selecting a new role
  };

  // Pagination calculations
  const totalPages = Math.ceil(roleUsers.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const paginatedRoleUsers = roleUsers.slice(startIndex, endIndex);

  const handleAddUserToRole = async (userId: string) => {
    if (!selectedRole) return;

    try {
      await assignRoleToUser(call, userId, selectedRole.id);
      // Refresh role users
      const users = await getUsersByRole(call, selectedRole.id);
      setRoleUsers(users);
      setShowAddUserModal(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to assign role");
    }
  };

  const handleRemoveUserFromRole = async (userId: string) => {
    if (!selectedRole) return;

    if (
      !window.confirm(
        "Are you sure you want to remove this role from the user?"
      )
    ) {
      return;
    }

    try {
      await removeRoleFromUser(call, userId, selectedRole.id);
      // Refresh role users
      const users = await getUsersByRole(call, selectedRole.id);
      setRoleUsers(users);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to remove role");
    }
  };

  const handleOpenAddUser = async () => {
    try {
      const users = await getUsers(call);
      setAllUsers(users);
      setShowAddUserModal(true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to load users");
    }
  };

  if (loading) {
    return <p>Loading roles...</p>;
  }

  return (
    <div style={{ display: "flex", gap: "24px", height: "600px" }}>
      {/* Roles List */}
      <div style={{ flex: "0 0 300px" }}>
        <div className="matter-card" style={{ height: "100%" }}>
          <div className="card-header">
            <h3>Security Roles</h3>
            <span className="card-subtitle">Select a role to manage</span>
          </div>
          <div style={{ overflowY: "auto", maxHeight: "500px" }}>
            {roles.map((role) => (
              <div
                key={role.id}
                onClick={() => handleSelectRole(role)}
                style={{
                  padding: "12px 16px",
                  cursor: "pointer",
                  borderBottom: "1px solid #e5e7eb",
                  backgroundColor:
                    selectedRole?.id === role.id ? "#eef2ff" : "transparent",
                }}
              >
                <div style={{ fontWeight: 500 }}>{role.name}</div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {role.businessUnit}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role Users */}
      <div style={{ flex: 1 }}>
        {selectedRole ? (
          <div className="matter-card" style={{ height: "100%" }}>
            <div className="card-header" style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                <h3>{selectedRole.name}</h3>
                <span className="card-subtitle">
                  Users with this role ({roleUsers.length})
                </span>
              </div>
              <button onClick={handleOpenAddUser} className="btn-primary">
                Add User to Role
              </button>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRoleUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <button
                        onClick={() =>
                          handleRemoveUserFromRole(user.id)
                        }
                        className="btn-icon btn-danger"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {roleUsers.length === 0 && (
              <div className="empty-state">No users assigned to this role</div>
            )}

            {/* Pagination */}
            {roleUsers.length > recordsPerPage && (
              <div className="pagination">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {totalPages} ({roleUsers.length} total)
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
        ) : (
          <div className="matter-card" style={{ height: "100%" }}>
            <div className="empty-state">Select a role to view details</div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="modal-overlay" onClick={() => setShowAddUserModal(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: "80vh", overflowY: "auto" }}
          >
            <h2>Add User to {selectedRole?.name}</h2>
            <div style={{ marginTop: "20px" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers
                    .filter(
                      (user) =>
                        !roleUsers.some((ru) => ru.id === user.id)
                    )
                    .map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <button
                            onClick={() => handleAddUserToRole(user.id)}
                            className="btn-primary"
                            style={{ padding: "6px 12px", fontSize: "13px" }}
                          >
                            Add
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="modal-actions">
              <button
                onClick={() => setShowAddUserModal(false)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

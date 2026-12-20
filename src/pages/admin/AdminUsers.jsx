import { useCallback, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { deleteAdminUser, getAdminUsers, updateAdminUserRole } from "../../services/adminService";
import AdminDeleteDialog from "./AdminDeleteDialog";
import AdminTable from "./AdminTable";
import formatAdminDate from "./formatAdminDate";
import useAdminList from "./useAdminList";

const roles = { user: "Member", organizer: "Organizer", admin: "Admin" };

function UserRow({ account, isSelf, onDelete, reload }) {
  const [role, setRole] = useState(account.role);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const name = account.fullName || account.username || "Unnamed user";

  async function saveRole() {
    if (saving || role === account.role) return;
    setSaving(true);
    setError("");
    try {
      await updateAdminUserRole(account._id, role);
      reload();
    } catch (requestError) {
      const status = requestError.response?.status;
      setError(status === 400 || status === 404
        ? requestError.response.data?.err || "Couldn't save the role."
        : "Couldn't save the role. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td><strong>{name}</strong> {isSelf && <span className="admin-badge">You</span>}</td>
      <td>{account.username || "—"}</td>
      <td>{account.email || "—"}</td>
      <td>
        {isSelf ? <span className="admin-badge admin-badge--positive">{roles[account.role]}</span> : (
          <select
            className="admin-field"
            aria-label={"Role for " + name}
            value={role}
            disabled={saving}
            onChange={(event) => setRole(event.target.value)}
          >
            {Object.entries(roles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        )}
      </td>
      <td>{formatAdminDate(account.createdAt)}</td>
      <td>
        {!isSelf && (
          <>
            <div className="admin-actions">
              <button className="admin-button" type="button" disabled={saving || role === account.role} onClick={saveRole}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button className="admin-button admin-button--delete" type="button" disabled={saving} onClick={onDelete}>
                Delete
              </button>
            </div>
            {error && <p className="admin-dashboard__error" role="alert">{error}</p>}
          </>
        )}
      </td>
    </tr>
  );
}

export default function AdminUsers() {
  const { user } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const load = useCallback((signal) => getAdminUsers({
    search: search.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&"),
    role,
  }, signal), [search, role]);
  const { rows, error, reload } = useAdminList(load);

  function searchUsers(event) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  return (
    <section className="admin-section" aria-labelledby="admin-users-title">
      <header className="admin-section__header">
        <h2 id="admin-users-title">Users</h2>
        <p>Find accounts and manage user roles.</p>
      </header>
      <form className="admin-filters" role="search" aria-label="Search users" onSubmit={searchUsers}>
        <input
          className="admin-field admin-filters__search"
          type="search"
          aria-label="Name, username or email"
          placeholder="Search name, username or email"
          value={searchInput}
          maxLength={100}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <button className="admin-button admin-button--primary" type="submit">Search</button>
        <select className="admin-field" value={role} onChange={(event) => setRole(event.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          {Object.entries(roles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {(search || role || searchInput) && (
          <button className="admin-button" type="button" onClick={() => {
            setSearchInput("");
            setSearch("");
            setRole("");
          }}>Clear filters</button>
        )}
      </form>
      <AdminTable title="Users" columns={["Name", "Username", "Email", "Role", "Joined", "Actions"]}
        rows={rows} error={error} reload={reload} emptyMessage="No users found.">
        {rows?.map((account) => (
          <UserRow
            key={account._id}
            account={account}
            isSelf={account._id === user._id}
            onDelete={() => setSelectedUser(account)}
            reload={reload}
          />
        ))}
      </AdminTable>
      {selectedUser && (
        <AdminDeleteDialog
          title="Delete user?"
          name={selectedUser.fullName || selectedUser.username || selectedUser.email || "Unnamed user"}
          description="This permanently removes the user, their bookings, any events they organize, and bookings for those events."
          onDelete={() => deleteAdminUser(selectedUser._id)}
          onClose={() => setSelectedUser(null)}
          onDeleted={() => {
            setSelectedUser(null);
            reload();
          }}
        />
      )}
    </section>
  );
}

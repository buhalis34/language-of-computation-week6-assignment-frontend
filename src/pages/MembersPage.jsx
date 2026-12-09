import { useEffect, useState } from "react";
import { apiRequest, formatDate } from "../api.js";

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // "Add member" form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Which member is being edited (null = nobody) and the values in the edit boxes
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  function loadMembers() {
    return apiRequest("/members")
      .then((data) => setMembers(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // Load the members once when the page opens
  useEffect(() => {
    apiRequest("/members")
      .then((data) => setMembers(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function showSuccess(text) {
    setError("");
    setSuccess(text);
  }

  function showError(text) {
    setSuccess("");
    setError(text);
  }

  async function addMember(event) {
    event.preventDefault();
    try {
      const member = await apiRequest("/members", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      setName("");
      setEmail("");
      showSuccess(`Added ${member.name}.`);
      loadMembers();
    } catch (err) {
      showError(err.message);
    }
  }

  function startEditing(member) {
    setEditingId(member.id);
    setEditName(member.name);
    setEditEmail(member.email);
  }

  async function saveMember(id) {
    try {
      const member = await apiRequest(`/members/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name: editName.trim(), email: editEmail.trim() }),
      });
      setEditingId(null);
      showSuccess(`Updated ${member.name}.`);
      loadMembers();
    } catch (err) {
      showError(err.message);
    }
  }

  return (
    <div>
      <h1>Members</h1>
      <p className="subtitle">View, add and update library members.</p>

      <form className="card" onSubmit={addMember}>
        <h2>Add a member</h2>
        <div className="form-row">
          <label>
            Name
            <input
              required
              placeholder="Ada Lovelace"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              placeholder="ada@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <button className="button" type="submit">
            Add member
          </button>
        </div>
      </form>

      {error && <p className="message error">{error}</p>}
      {success && <p className="message success">{success}</p>}

      <div className="card table-wrapper">
        <h2>All members ({members.length})</h2>
        {loading && <p className="muted">Loading members…</p>}
        {!loading && members.length === 0 && (
          <p className="muted">No members yet. Add the first one above.</p>
        )}
        {members.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) =>
                editingId === member.id ? (
                  <tr key={member.id}>
                    <td>{member.id}</td>
                    <td>
                      <input
                        aria-label="Name"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        aria-label="Email"
                        type="email"
                        value={editEmail}
                        onChange={(event) => setEditEmail(event.target.value)}
                      />
                    </td>
                    <td>{formatDate(member.joined_at)}</td>
                    <td className="actions">
                      <button className="button small" onClick={() => saveMember(member.id)}>
                        Save
                      </button>
                      <button
                        className="button small secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={member.id}>
                    <td>{member.id}</td>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{formatDate(member.joined_at)}</td>
                    <td className="actions">
                      <button
                        className="button small secondary"
                        onClick={() => startEditing(member)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

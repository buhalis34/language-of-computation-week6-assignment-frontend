import { useEffect, useState } from "react";
import { apiRequest, formatDate } from "../api.js";

// Today's date as "YYYY-MM-DD", the same format the backend uses for due dates
const today = new Date().toLocaleDateString("en-CA");

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [showReturned, setShowReturned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check-out form
  const [memberId, setMemberId] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [bookResults, setBookResults] = useState([]);
  const [bookId, setBookId] = useState("");
  const [days, setDays] = useState(14);

  function loadLoans() {
    const path = showReturned ? "/loans" : "/loans?active=true";
    return apiRequest(path)
      .then((data) => setLoans(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // Load the loans when the page opens and when the checkbox changes
  useEffect(() => {
    const path = showReturned ? "/loans" : "/loans?active=true";
    apiRequest(path)
      .then((data) => setLoans(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [showReturned]);

  // Load the members once, for the "Member" dropdown
  useEffect(() => {
    apiRequest("/members")
      .then((data) => setMembers(data))
      .catch((err) => setError(err.message));
  }, []);

  function showSuccess(text) {
    setError("");
    setSuccess(text);
  }

  function showError(text) {
    setSuccess("");
    setError(text);
  }

  // Find books that match the search text and are not checked out
  async function searchBooks(event) {
    event.preventDefault();
    try {
      const params = new URLSearchParams({ search: bookSearch.trim(), available: "true", limit: 20 });
      const data = await apiRequest(`/books?${params}`);
      setBookResults(data.items);
      setBookId(data.items.length > 0 ? String(data.items[0].id) : "");
      if (data.items.length === 0) showError("No available books match that search.");
      else setError("");
    } catch (err) {
      showError(err.message);
    }
  }

  async function checkOut() {
    try {
      const loan = await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(bookId),
          member_id: Number(memberId),
          days: Number(days),
        }),
      });
      showSuccess(
        `"${loan.book_title}" checked out to ${loan.member_name}. Due ${formatDate(loan.due_date)}.`,
      );
      // The book is no longer available, so clear the book choice
      setBookResults([]);
      setBookId("");
      setBookSearch("");
      loadLoans();
    } catch (err) {
      showError(err.message);
    }
  }

  async function returnBook(loan) {
    try {
      await apiRequest(`/loans/${loan.id}/return`, { method: "POST" });
      showSuccess(`"${loan.book_title}" was returned.`);
      loadLoans();
    } catch (err) {
      showError(err.message);
    }
  }

  const canCheckOut = memberId && bookId && days >= 1 && days <= 60;

  return (
    <div>
      <h1>Loans</h1>
      <p className="subtitle">Check books out to members and record returns.</p>

      <div className="card">
        <h2>Check out a book</h2>

        <form className="form-row" onSubmit={searchBooks}>
          <label style={{ flex: 3 }}>
            1. Find an available book
            <input
              type="search"
              required
              placeholder="Title or author"
              value={bookSearch}
              onChange={(event) => setBookSearch(event.target.value)}
            />
          </label>
          <button className="button secondary" type="submit">
            Find books
          </button>
        </form>

        <div className="form-row" style={{ marginTop: 12 }}>
          <label style={{ flex: 3 }}>
            2. Choose the book
            <select
              value={bookId}
              disabled={bookResults.length === 0}
              onChange={(event) => setBookId(event.target.value)}
            >
              {bookResults.length === 0 && <option value="">Search for a book first</option>}
              {bookResults.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} — {book.authors}
                </option>
              ))}
            </select>
          </label>
          <label>
            3. Member
            <select value={memberId} onChange={(event) => setMemberId(event.target.value)}>
              <option value="">Choose a member</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label style={{ flex: 0, minWidth: 90 }}>
            Days
            <input
              type="number"
              min="1"
              max="60"
              value={days}
              onChange={(event) => setDays(event.target.value)}
            />
          </label>
          <button className="button" disabled={!canCheckOut} onClick={checkOut}>
            Check out
          </button>
        </div>
        {members.length === 0 && (
          <p className="muted">There are no members yet. Add one on the Members page first.</p>
        )}
      </div>

      {error && <p className="message error">{error}</p>}
      {success && <p className="message success">{success}</p>}

      <div className="card table-wrapper">
        <div className="toolbar" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>
            {showReturned ? "All loans" : "Active loans"} ({loans.length})
          </h2>
          <label style={{ flex: "none", flexDirection: "row", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={showReturned}
              onChange={(event) => setShowReturned(event.target.checked)}
            />
            Show returned books too
          </label>
        </div>

        {loading && <p className="muted">Loading loans…</p>}
        {!loading && loans.length === 0 && (
          <p className="muted">
            {showReturned ? "No loans yet." : "No books are checked out right now."}
          </p>
        )}
        {loans.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Checked out</th>
                <th>Due</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td>{loan.book_title}</td>
                  <td>{loan.member_name}</td>
                  <td>{formatDate(loan.checked_out_at)}</td>
                  <td>{formatDate(loan.due_date)}</td>
                  <td>
                    <LoanStatus loan={loan} />
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {!loan.returned_at && (
                      <button className="button small" onClick={() => returnBook(loan)}>
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function LoanStatus({ loan }) {
  if (loan.returned_at) {
    return <span className="muted">Returned {formatDate(loan.returned_at)}</span>;
  }
  if (loan.due_date < today) {
    return <span className="badge unavailable">Overdue</span>;
  }
  return <span className="badge available">On loan</span>;
}

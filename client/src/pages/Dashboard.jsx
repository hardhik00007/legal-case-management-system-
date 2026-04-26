import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  createCase,
  createClient,
  fetchCases,
  fetchClients,
  deleteCase,
} from "../services/legalApi";
import { getErrorMessage } from "../utils/errorMessage";
import { getUser } from "../services/auth";

const STATUSES = ["Filed", "In Progress", "Hearing", "Closed"];

export default function Dashboard() {
  const user = getUser();
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientSubmitting, setClientSubmitting] = useState(false);
  const [clientError, setClientError] = useState("");

  const [caseClientId, setCaseClientId] = useState("");
  const [caseTitle, setCaseTitle] = useState("");
  const [caseDescription, setCaseDescription] = useState("");
  const [caseStatus, setCaseStatus] = useState("Filed");
  const [caseSubmitting, setCaseSubmitting] = useState(false);
  const [caseError, setCaseError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setError("");
      setLoading(true);
      try {
        const [caseList, clientList] = await Promise.all([
          fetchCases(),
          fetchClients(),
        ]);
        if (cancelled) return;
        setCases(caseList);
        setClients(clientList);
        setCaseClientId((prev) => {
          if (prev) return prev;
          return clientList[0]?._id ?? "";
        });
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, "Could not load data. Is the server running?"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateClient(e) {
    e.preventDefault();
    setClientError("");
    if (!clientName.trim()) {
      setClientError("Client name is required.");
      return;
    }
    setClientSubmitting(true);
    try {
      const client = await createClient({
        name: clientName.trim(),
        contactInfo: clientContact.trim() || undefined,
        address: clientAddress.trim() || undefined,
      });
      setClients((prev) =>
        [...prev, client].sort((a, b) => a.name.localeCompare(b.name))
      );
      setCaseClientId(client._id);
      setClientName("");
      setClientContact("");
      setClientAddress("");
    } catch (err) {
      setClientError(getErrorMessage(err, "Could not create client."));
    } finally {
      setClientSubmitting(false);
    }
  }

  async function handleCreateCase(e) {
    e.preventDefault();
    setCaseError("");
    if (!caseClientId) {
      setCaseError("Add a client first, then select them for the case.");
      return;
    }
    if (!caseTitle.trim()) {
      setCaseError("Title is required.");
      return;
    }
    setCaseSubmitting(true);
    try {
      const created = await createCase({
        clientId: caseClientId,
        title: caseTitle.trim(),
        description: caseDescription.trim() || undefined,
        status: caseStatus,
      });
      setCases((prev) => [created, ...prev]);
      setCaseTitle("");
      setCaseDescription("");
      setCaseStatus("Filed");
    } catch (err) {
      setCaseError(getErrorMessage(err, "Could not create case."));
    } finally {
      setCaseSubmitting(false);
    }
  }

  async function handleDeleteCase(caseId) {
    if (!window.confirm("Delete this case? This cannot be undone.")) return;
    try {
      await deleteCase(caseId);
      setCases((prev) => prev.filter((c) => c._id !== caseId));
    } catch (err) {
      alert(getErrorMessage(err, "Could not delete case."));
    }
  }

  return (
    <AppLayout title="Cases">
      <section className="panel intro-panel">
        <h2 className="intro-heading">
          👋 Hey{user?.name ? `, ${user.name}` : ""}
        </h2>
      </section>

      {error ? <p className="error banner">{error}</p> : null}

      {loading ? (
        <div className="loading-row">
          <div className="spinner" />
          Loading data…
        </div>
      ) : (
        <>
          <section className="panel">
            <h2>Add Client</h2>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Every case must belong to a client. Create at least one before
              opening a case.
            </p>
            <form onSubmit={handleCreateClient} className="form grid-2">
              {clientError ? (
                <p className="error col-span-2">{clientError}</p>
              ) : null}
              <label>
                Name *
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  placeholder="Client full name"
                />
              </label>
              <label>
                Contact
                <input
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="Phone or email"
                />
              </label>
              <label className="col-span-2">
                Address
                <input
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <div className="col-span-2">
                <button type="submit" disabled={clientSubmitting}>
                  {clientSubmitting ? "Saving…" : "Save client"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <h2>New Case</h2>
            <form onSubmit={handleCreateCase} className="form grid-2">
              {caseError ? (
                <p className="error col-span-2">{caseError}</p>
              ) : null}
              <label>
                Client *
                <select
                  value={caseClientId}
                  onChange={(e) => setCaseClientId(e.target.value)}
                  required
                  disabled={!clients.length}
                >
                  {!clients.length ? (
                    <option value="">No clients yet</option>
                  ) : (
                    clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </label>
              <label>
                Status
                <select
                  value={caseStatus}
                  onChange={(e) => setCaseStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="col-span-2">
                Title *
                <input
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  required
                  placeholder="Brief case title"
                />
              </label>
              <label className="col-span-2">
                Description
                <textarea
                  value={caseDescription}
                  onChange={(e) => setCaseDescription(e.target.value)}
                  rows={3}
                  placeholder="Optional case description"
                />
              </label>
              <div className="col-span-2">
                <button type="submit" disabled={caseSubmitting || !clients.length}>
                  {caseSubmitting ? "Creating…" : "Create case"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <h2>All Cases {cases.length > 0 && <span className="muted" style={{ fontWeight: 400, fontSize: "0.85rem" }}>({cases.length})</span>}</h2>
            {!cases.length ? (
              <div className="empty-state">
                <p>No cases yet — create one above.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Client</th>
                      <th>Status</th>
                      <th>Updated</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases.map((c) => (
                      <tr key={c._id}>
                        <td style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                          {c.title}
                        </td>
                        <td>{c.clientId?.name ?? "—"}</td>
                        <td>
                          <span className="pill" data-status={c.status}>
                            {c.status}
                          </span>
                        </td>
                        <td className="muted small">
                          {c.updatedAt
                            ? new Date(c.updatedAt).toLocaleDateString(
                                undefined,
                                { month: "short", day: "numeric", year: "numeric" }
                              )
                            : "—"}
                        </td>
                        <td style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
                          <Link to={`/cases/${c._id}`} className="link-button">
                            View →
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteCase(c._id)}
                            className="btn-danger"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AppLayout>
  );
}

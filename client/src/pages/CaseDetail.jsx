import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  createHearing,
  fetchCase,
  fetchHearings,
  fetchTimeline,
} from "../services/legalApi";
import { getErrorMessage } from "../utils/errorMessage";

export default function CaseDetail() {
  const { caseId } = useParams();
  const [legalCase, setLegalCase] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [hearings, setHearings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [hearingDate, setHearingDate] = useState("");
  const [hearingNotes, setHearingNotes] = useState("");
  const [hearingSubmitting, setHearingSubmitting] = useState(false);
  const [hearingError, setHearingError] = useState("");

  const loadAll = useCallback(async () => {
    if (!caseId) return;
    setError("");
    setLoading(true);
    try {
      const [c, t, h] = await Promise.all([
        fetchCase(caseId),
        fetchTimeline(caseId),
        fetchHearings(caseId),
      ]);
      setLegalCase(c);
      setTimeline(t);
      setHearings(h);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load case."));
      setLegalCase(null);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddHearing(e) {
    e.preventDefault();
    setHearingError("");
    if (!hearingDate) {
      setHearingError("Pick a date and time for the hearing.");
      return;
    }
    setHearingSubmitting(true);
    try {
      await createHearing({
        caseId,
        hearingDate: new Date(hearingDate).toISOString(),
        notes: hearingNotes.trim() || undefined,
      });
      setHearingNotes("");
      setHearingDate("");
      await loadAll();
    } catch (err) {
      setHearingError(getErrorMessage(err, "Could not add hearing."));
    } finally {
      setHearingSubmitting(false);
    }
  }

  const title = legalCase?.title ?? "Case";

  return (
    <AppLayout title={title}>
      <p className="back-row">
        <Link to="/dashboard">← Back to cases</Link>
      </p>

      {error && !legalCase ? (
        <p className="error banner">{error}</p>
      ) : null}

      {loading ? (
        <div className="loading-row">
          <div className="spinner" />
          Loading case…
        </div>
      ) : legalCase ? (
        <>
          <section className="panel">
            <h2>Case Details</h2>
            <dl className="detail-grid">
              <dt>Title</dt>
              <dd>{legalCase.title}</dd>
              <dt>Status</dt>
              <dd>
                <span className="pill" data-status={legalCase.status}>
                  {legalCase.status}
                </span>
              </dd>
              <dt>Client</dt>
              <dd>{legalCase.clientId?.name ?? "—"}</dd>
              {legalCase.clientId?.contactInfo ? (
                <>
                  <dt>Contact</dt>
                  <dd>{legalCase.clientId.contactInfo}</dd>
                </>
              ) : null}
              {legalCase.clientId?.address ? (
                <>
                  <dt>Address</dt>
                  <dd>{legalCase.clientId.address}</dd>
                </>
              ) : null}
              <dt>Description</dt>
              <dd style={{ color: legalCase.description ? "var(--text-primary)" : "var(--text-muted)" }}>
                {legalCase.description || "No description"}
              </dd>
            </dl>
          </section>

          <div className="two-col">
            <section className="panel">
              <h2>Timeline</h2>
              {!timeline.length ? (
                <p className="hearing-list-empty">No events yet.</p>
              ) : (
                <ul className="timeline">
                  {timeline.map((item) => (
                    <li key={item._id} className="timeline-item">
                      <div className="timeline-dot" aria-hidden />
                      <div className="timeline-body">
                        <p className="timeline-activity">{item.activity}</p>
                        <time className="timeline-time">
                          {item.timestamp
                            ? new Date(item.timestamp).toLocaleString()
                            : ""}
                        </time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <h2>Hearings</h2>
              <form onSubmit={handleAddHearing} className="form hearing-form">
                {hearingError ? (
                  <p className="error">{hearingError}</p>
                ) : null}
                <label>
                  Date &amp; time *
                  <input
                    type="datetime-local"
                    value={hearingDate}
                    onChange={(e) => setHearingDate(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Notes
                  <textarea
                    value={hearingNotes}
                    onChange={(e) => setHearingNotes(e.target.value)}
                    rows={2}
                    placeholder="Optional notes"
                  />
                </label>
                <button type="submit" disabled={hearingSubmitting}>
                  {hearingSubmitting ? "Adding…" : "Add hearing"}
                </button>
              </form>

              {!hearings.length ? (
                <p className="hearing-list-empty">No hearings scheduled.</p>
              ) : (
                <ul className="hearing-list">
                  {hearings.map((h) => (
                    <li key={h._id} className="hearing-card">
                      <strong>
                        {h.hearingDate
                          ? new Date(h.hearingDate).toLocaleString()
                          : ""}
                      </strong>
                      {h.notes ? <p>{h.notes}</p> : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : (
        !loading && (
          <div className="empty-state">
            <p>Case not found.</p>
          </div>
        )
      )}
    </AppLayout>
  );
}

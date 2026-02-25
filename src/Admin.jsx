import { useState, useEffect } from "react";
import { fetchAggregates } from "./supabase.js";

// Simple password gate — set VITE_ADMIN_PASSWORD in your .env
// This is client-side only (fine for low-stakes internal use).
// For stronger security, put /admin behind Netlify's password protection instead.
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "changeme";

const PROFILE_META = {
  "Fear/Anxiety":        { emoji: "👁️", color: "#E8A838", label: "Vigilant Monitor" },
  "Anger":               { emoji: "🔥", color: "#D94F3D", label: "Engaged Challenger" },
  "Awe/Hope":            { emoji: "✨", color: "#5B8FD4", label: "Connective Amplifier" },
  "Sadness":             { emoji: "🌧️", color: "#7B9EA6", label: "Empathic Processor" },
  "Motivated Concern":   { emoji: "🧭", color: "#4CAF84", label: "Informed Activist" },
  "Skepticism":          { emoji: "🔍", color: "#9B7ED6", label: "Critical Evaluator" },
  "Overwhelm":           { emoji: "🌊", color: "#E87060", label: "Overloaded Observer" },
  "Disgust":             { emoji: "😶", color: "#8B9467", label: "Disengaged Realist" },
  "Disconnection":       { emoji: "🪟", color: "#A0A0A0", label: "Detached Observer" },
  "Anxiety Scrolling":   { emoji: "📱", color: "#E8A838", label: "Anxiety Scroller" },
  "Intentional Consumption": { emoji: "📚", color: "#4CAF84", label: "Intentional Consumer" },
  "Avoidance":           { emoji: "🙈", color: "#7B9EA6", label: "Avoider" },
  "Resilience":          { emoji: "🛡️", color: "#5B8FD4", label: "Resilient" },
};

function aggregate(rows) {
  if (!rows || rows.length === 0) return null;

  const profileCounts = {};
  const behaviorTotals = { seek: 0, share: 0, avoid: 0, discuss: 0, act: 0 };
  const byDay = {};

  rows.forEach(row => {
    // Profile distribution
    const d = row.dominant_emotion || "Unknown";
    profileCounts[d] = (profileCounts[d] || 0) + 1;

    // Behavior totals
    behaviorTotals.seek    += row.seek_count    || 0;
    behaviorTotals.share   += row.share_count   || 0;
    behaviorTotals.avoid   += row.avoid_count   || 0;
    behaviorTotals.discuss += row.discuss_count || 0;
    behaviorTotals.act     += row.act_count     || 0;

    // Completions per day
    if (row.completed_at) {
      const day = row.completed_at.slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
    }
  });

  const total = rows.length;
  const behaviorAvg = {
    seek:    (behaviorTotals.seek    / total).toFixed(2),
    share:   (behaviorTotals.share   / total).toFixed(2),
    avoid:   (behaviorTotals.avoid   / total).toFixed(2),
    discuss: (behaviorTotals.discuss / total).toFixed(2),
    act:     (behaviorTotals.act     / total).toFixed(2),
  };

  const sortedDays = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30); // last 30 days

  return { profileCounts, behaviorAvg, sortedDays, total };
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  function handleLogin(e) {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      setAuthed(true);
    } else {
      setPwError(true);
    }
  }

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    fetchAggregates().then(({ data, error }) => {
      setLoading(false);
      if (error) { setError(error.message); return; }
      setRows(data);
    });
  }, [authed]);

  const stats = rows ? aggregate(rows) : null;
  const maxDayCount = stats ? Math.max(...stats.sortedDays.map(([,v]) => v), 1) : 1;

  if (!authed) {
    return (
      <div style={S.root}>
        <div style={S.loginCard}>
          <div style={S.badge}>ADMIN</div>
          <h1 style={S.loginTitle}>Results Dashboard</h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Password"
              value={pw}
              onChange={e => { setPw(e.target.value); setPwError(false); }}
              style={{ ...S.input, ...(pwError ? S.inputError : {}) }}
              autoFocus
            />
            {pwError && <p style={S.errorMsg}>Incorrect password</p>}
            <button type="submit" style={S.loginBtn}>Enter →</button>
          </form>
          <p style={S.loginNote}>
            Set <code style={S.code}>VITE_ADMIN_PASSWORD</code> in your <code style={S.code}>.env</code> file.<br/>
            For stronger protection, use Netlify's built-in password feature instead.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={S.root}>
      <div style={S.wrap}>
        <div style={S.header}>
          <div>
            <div style={S.badge}>ADMIN DASHBOARD</div>
            <h1 style={S.pageTitle}>Aggregate Results</h1>
          </div>
          <a href="/" style={S.backLink}>← View Quiz</a>
        </div>

        {loading && <p style={S.loading}>Loading results…</p>}
        {error && <p style={S.errorMsg}>Error: {error}</p>}

        {stats && (
          <>
            {/* Summary row */}
            <div style={S.statRow}>
              {[
                { label: "Total completions", value: stats.total },
                { label: "Most common profile", value: Object.entries(stats.profileCounts).sort((a,b) => b[1]-a[1])[0]?.[0] || "—" },
                { label: "Avg. seek score", value: stats.behaviorAvg.seek },
                { label: "Avg. share score", value: stats.behaviorAvg.share },
                { label: "Avg. act score", value: stats.behaviorAvg.act },
              ].map(s => (
                <div key={s.label} style={S.statCard}>
                  <div style={S.statValue}>{s.value}</div>
                  <div style={S.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Profile distribution */}
            <div style={S.section}>
              <h2 style={S.sectionTitle}>Profile Distribution</h2>
              <p style={S.sectionSub}>How your audience clusters across emotional profiles</p>
              {Object.entries(stats.profileCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([profile, count]) => {
                  const meta = PROFILE_META[profile] || { emoji: "●", color: "#888", label: profile };
                  const pct = ((count / stats.total) * 100).toFixed(1);
                  return (
                    <div key={profile} style={S.profileRow}>
                      <div style={S.profileLeft}>
                        <span style={S.profileEmoji}>{meta.emoji}</span>
                        <div>
                          <div style={S.profileName}>{meta.label}</div>
                          <div style={S.profileEmotion}>{profile}</div>
                        </div>
                      </div>
                      <div style={S.barTrack}>
                        <div style={{
                          ...S.barFill,
                          width: `${pct}%`,
                          background: meta.color,
                        }} />
                      </div>
                      <div style={S.profileStat}>
                        <span style={{ color: meta.color }}>{pct}%</span>
                        <span style={S.profileCount}>{count}</span>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Behavior averages */}
            <div style={S.section}>
              <h2 style={S.sectionTitle}>Average Behavioral Tendency Scores</h2>
              <p style={S.sectionSub}>Mean score per behavior dimension across all completions (max possible: 3)</p>
              {[
                { key: "seek",    label: "Information Seeking", icon: "🔍", color: "#E8A838" },
                { key: "share",   label: "Sharing",             icon: "📤", color: "#D94F3D" },
                { key: "avoid",   label: "Avoidance",           icon: "🙈", color: "#7B9EA6" },
                { key: "discuss", label: "Discussion",          icon: "💬", color: "#5B8FD4" },
                { key: "act",     label: "Action",              icon: "⚡", color: "#4CAF84" },
              ].map(b => (
                <div key={b.key} style={S.behaviorRow}>
                  <div style={S.behaviorLabel}>
                    <span>{b.icon}</span>
                    <span>{b.label}</span>
                  </div>
                  <div style={S.barTrack}>
                    <div style={{
                      ...S.barFill,
                      width: `${(parseFloat(stats.behaviorAvg[b.key]) / 3) * 100}%`,
                      background: b.color,
                    }} />
                  </div>
                  <span style={S.behaviorVal}>{stats.behaviorAvg[b.key]}</span>
                </div>
              ))}
            </div>

            {/* Completions over time */}
            {stats.sortedDays.length > 0 && (
              <div style={S.section}>
                <h2 style={S.sectionTitle}>Completions Over Time</h2>
                <p style={S.sectionSub}>Last 30 days</p>
                <div style={S.timelineWrap}>
                  {stats.sortedDays.map(([day, count]) => (
                    <div key={day} style={S.dayCol}>
                      <div style={S.dayBarWrap}>
                        <div style={{
                          ...S.dayBar,
                          height: `${Math.max(4, (count / maxDayCount) * 100)}%`,
                        }} />
                      </div>
                      <div style={S.dayLabel}>{day.slice(5)}</div>
                      <div style={S.dayCount}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Raw data note */}
            <div style={S.note}>
              <strong style={{ color: "#C9A85C" }}>Need raw data?</strong> Go to your Supabase dashboard → Table Editor → <code style={S.code}>quiz_results</code> → Export CSV. Each row includes all behavioral scores, the dominant emotion, individual answers, timestamp, and referrer URL.
            </div>
          </>
        )}

        {rows && rows.length === 0 && (
          <div style={S.emptyState}>
            <div style={S.emptyEmoji}>📭</div>
            <p>No completions yet. Share the quiz link to start collecting results.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const S = {
  root: {
    minHeight: "100vh",
    background: "#EDEEE6",
    color: "#2C3E2C",
    fontFamily: "'Georgia', 'Times New Roman', serif",
    padding: "2rem 1.25rem 5rem",
  },
  wrap: { maxWidth: 860, margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "2.5rem",
  },
  badge: {
    display: "inline-block",
    fontSize: 10,
    letterSpacing: "0.18em",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    color: "#5A7A5A",
    border: "1px solid #B8CDB8",
    borderRadius: 20,
    padding: "3px 12px",
    marginBottom: "0.5rem",
    background: "#F2F7F2",
  },
  pageTitle: {
    fontSize: "clamp(1.5rem, 4vw, 2rem)",
    fontWeight: 400,
    letterSpacing: "-0.02em",
    color: "#1E3320",
  },
  backLink: {
    fontSize: "0.85rem",
    color: "#5A7A5A",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    textDecoration: "none",
    border: "1px solid #C8D8C8",
    borderRadius: 6,
    padding: "0.4rem 0.9rem",
  },
  loading: { color: "#6A8A6A", fontFamily: "'Georgia', serif", fontStyle: "italic", fontSize: "0.85rem" },
  statRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 12,
    marginBottom: "2.5rem",
  },
  statCard: {
    background: "#FFFFFF",
    border: "1px solid #D4DDD4",
    borderRadius: 8,
    padding: "1rem 1.25rem",
    boxShadow: "0 1px 4px rgba(44,62,44,0.05)",
  },
  statValue: {
    fontSize: "clamp(1.25rem, 3vw, 1.6rem)",
    fontWeight: 400,
    color: "#2D4A2D",
    marginBottom: "0.25rem",
    letterSpacing: "-0.02em",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    color: "#6A8A6A",
  },
  section: {
    marginBottom: "2.5rem",
    background: "#FFFFFF",
    border: "1px solid #D4DDD4",
    borderRadius: 8,
    padding: "1.5rem",
    boxShadow: "0 1px 4px rgba(44,62,44,0.05)",
  },
  sectionTitle: {
    fontSize: "0.9rem",
    fontWeight: 400,
    marginBottom: "0.25rem",
    fontFamily: "'Georgia', serif",
    color: "#1E3320",
  },
  sectionSub: {
    fontSize: "0.78rem",
    color: "#8A9E8A",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    marginBottom: "1.5rem",
  },
  profileRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: "0.9rem",
  },
  profileLeft: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: 220,
    flexShrink: 0,
  },
  profileEmoji: { fontSize: "1.1rem" },
  profileName: { fontSize: "0.85rem", color: "#2C3E2C" },
  profileEmotion: { fontSize: "0.72rem", color: "#6A8A6A", fontFamily: "'Georgia', serif", fontStyle: "italic" },
  barTrack: {
    flex: 1,
    height: 8,
    background: "#E8EEE8",
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
    transition: "width 0.8s ease",
  },
  profileStat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    width: 56,
    fontSize: "0.85rem",
    fontFamily: "'Georgia', serif",
  },
  profileCount: { fontSize: "0.72rem", color: "#8A9E8A" },
  behaviorRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: "0.75rem",
  },
  behaviorLabel: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    width: 160,
    fontSize: "0.83rem",
    color: "#6A8A6A",
    flexShrink: 0,
  },
  behaviorVal: {
    width: 36,
    fontSize: "0.78rem",
    color: "#8A9E8A",
    fontFamily: "'Georgia', serif",
    textAlign: "right",
  },
  timelineWrap: {
    display: "flex",
    alignItems: "flex-end",
    gap: 4,
    height: 120,
    overflowX: "auto",
    paddingBottom: 4,
  },
  dayCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    minWidth: 28,
    flex: "0 0 28px",
    height: "100%",
  },
  dayBarWrap: {
    flex: 1,
    display: "flex",
    alignItems: "flex-end",
    width: "100%",
  },
  dayBar: {
    width: "100%",
    background: "#3D6B3D",
    borderRadius: "2px 2px 0 0",
    opacity: 0.8,
  },
  dayLabel: {
    fontSize: 9,
    color: "#8A9E8A",
    fontFamily: "'Georgia', serif",
    whiteSpace: "nowrap",
  },
  dayCount: {
    fontSize: 9,
    color: "#6A8A6A",
    fontFamily: "'Georgia', serif",
  },
  note: {
    background: "#F2F7F2",
    border: "1px solid #C8D8C8",
    borderRadius: 4,
    padding: "1.25rem",
    fontSize: "0.88rem",
    lineHeight: 1.7,
    color: "#A09890",
  },
  code: {
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    background: "#E8EEE8",
    padding: "1px 5px",
    borderRadius: 2,
    fontSize: "0.85em",
  },
  emptyState: {
    textAlign: "center",
    padding: "4rem 2rem",
    color: "#8A9E8A",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    fontSize: "0.88rem",
  },
  emptyEmoji: { fontSize: "2rem", marginBottom: "1rem" },
  loginCard: {
    maxWidth: 400,
    margin: "15vh auto 0",
    background: "#FFFFFF",
    border: "1px solid #D4DDD4",
    borderRadius: 12,
    padding: "2.5rem",
    boxShadow: "0 2px 20px rgba(44,62,44,0.08)",
  },
  loginTitle: {
    fontSize: "1.5rem",
    fontWeight: 400,
    marginBottom: "1.5rem",
    letterSpacing: "-0.02em",
    color: "#1E3320",
  },
  input: {
    display: "block",
    width: "100%",
    background: "#F8FAF8",
    border: "1px solid #C8D8C8",
    borderRadius: 6,
    padding: "0.75rem 1rem",
    color: "#2C3E2C",
    fontSize: "1rem",
    fontFamily: "'Courier New', monospace",
    marginBottom: "0.75rem",
    outline: "none",
  },
  inputError: { borderColor: "#C0392B" },
  errorMsg: { color: "#C0392B", fontSize: "0.82rem", fontFamily: "'Courier New', monospace", marginBottom: "0.75rem" },
  loginBtn: {
    display: "block",
    width: "100%",
    background: "#2D4A2D",
    color: "#FFFFFF",
    border: "none",
    borderRadius: 8,
    padding: "0.75rem",
    fontSize: "0.95rem",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    fontWeight: 400,
    cursor: "pointer",
    marginBottom: "1.5rem",
  },
  loginNote: {
    fontSize: 11,
    color: "#8A9E8A",
    fontFamily: "'Georgia', serif",
    fontStyle: "italic",
    lineHeight: 1.7,
  },
};

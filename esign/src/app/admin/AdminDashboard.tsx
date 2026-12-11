"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type AgreementRow = {
  id: string;
  token: string;
  status: "PENDING" | "SIGNED" | "EXPIRED";
  companyName: string | null;
  representativeName: string | null;
  mcNumber: string | null;
  pricingText: string | null;
  expiresAt: string | null;
  signedAt: string | null;
  createdAt: string;
  signedPdfPath: string | null;
  signingUrl: string;
};

export function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [agreements, setAgreements] = useState<AgreementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "SIGNED" | "EXPIRED">("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [mcNumber, setMcNumber] = useState("");
  const [pricingPercent, setPricingPercent] = useState("10");
  const [pricingCustom, setPricingCustom] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(30);
  const [createdLink, setCreatedLink] = useState<string | null>(null);

  const PRICING_PRESETS = ["8", "10", "12", "15", "20"];

  function buildPricingText() {
    const custom = pricingCustom.trim();
    if (custom) return custom;
    const pct = pricingPercent.trim();
    if (!pct) return null;
    return `${pct}% of gross revenue`;
  }

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agreements");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setAgreements(data.agreements);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (filter === "ALL") return agreements;
    return agreements.filter((a) => a.status === filter);
  }, [agreements, filter]);

  const counts = useMemo(() => {
    return {
      ALL: agreements.length,
      PENDING: agreements.filter((a) => a.status === "PENDING").length,
      SIGNED: agreements.filter((a) => a.status === "SIGNED").length,
      EXPIRED: agreements.filter((a) => a.status === "EXPIRED").length,
    };
  }, [agreements]);

  function absoluteUrl(path: string) {
    if (typeof window === "undefined") return path;
    return `${window.location.origin}${path}`;
  }

  async function copyLink(row: AgreementRow) {
    const url = absoluteUrl(row.signingUrl);
    await navigator.clipboard.writeText(url);
    setCopiedId(row.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function createAgreement(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreatedLink(null);
    setError(null);
    try {
      const pricingText = buildPricingText();
      if (!pricingText) {
        throw new Error("Please set a pricing percentage (Section 2)");
      }
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim() || null,
          mcNumber: mcNumber.trim() || null,
          pricingText,
          expiresInDays,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Create failed");
      const url = absoluteUrl(data.agreement.signingUrl);
      setCreatedLink(url);
      setCompanyName("");
      setMcNumber("");
      setPricingPercent("10");
      setPricingCustom("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="eyebrow">AZ Expedite LLC</p>
          <h1>Agreement Dashboard</h1>
          <p className="lede">Create unique signing links, track status, and download signed PDFs.</p>
        </div>
        <div className="admin-user">
          <span>{adminEmail}</span>
          <button type="button" className="btn ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <section className="admin-create">
        <h2>Create new agreement</h2>
        <form className="create-grid" onSubmit={createAgreement}>
          <label>
            <span>Company Name (optional prefill)</span>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </label>
          <label>
            <span>MC Number (optional prefill)</span>
            <input value={mcNumber} onChange={(e) => setMcNumber(e.target.value)} />
          </label>
          <label>
            <span>Expires in (days)</span>
            <input
              type="number"
              min={1}
              max={365}
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(Number(e.target.value))}
            />
          </label>

          <div className="pricing-section span-2">
            <div className="pricing-head">
              <h3>Section 2 — Pricing</h3>
              <p>
                Set your dispatch percentage. This is stamped into the agreement Pricing section.
              </p>
            </div>
            <div className="pricing-presets">
              {PRICING_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className={
                    !pricingCustom && pricingPercent === pct ? "preset active" : "preset"
                  }
                  onClick={() => {
                    setPricingPercent(pct);
                    setPricingCustom("");
                  }}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <div className="pricing-row">
              <label>
                <span>Your percentage (%)</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step="0.5"
                  value={pricingPercent}
                  onChange={(e) => {
                    setPricingPercent(e.target.value);
                    setPricingCustom("");
                  }}
                  placeholder="10"
                  required={!pricingCustom.trim()}
                />
              </label>
              <label>
                <span>Or custom pricing text (optional)</span>
                <input
                  value={pricingCustom}
                  onChange={(e) => setPricingCustom(e.target.value)}
                  placeholder="e.g. $175 per load / 10% of gross"
                />
              </label>
            </div>
            <p className="pricing-preview">
              Will appear on agreement:{" "}
              <strong>{buildPricingText() || "— set a percentage —"}</strong>
            </p>
          </div>

          <div className="create-actions span-2">
            <button className="btn primary" type="submit" disabled={creating}>
              {creating ? "Creating…" : "Create & get link"}
            </button>
          </div>
        </form>
        {createdLink && (
          <div className="created-link">
            <p>Share this link via WhatsApp or email:</p>
            <code>{createdLink}</code>
            <button
              type="button"
              className="btn ghost"
              onClick={() => navigator.clipboard.writeText(createdLink)}
            >
              Copy link
            </button>
          </div>
        )}
      </section>

      <section className="admin-list">
        <div className="list-head">
          <h2>All agreements</h2>
          <div className="filters">
            {(["ALL", "PENDING", "SIGNED", "EXPIRED"] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={filter === f ? "active" : ""}
                onClick={() => setFilter(f)}
              >
                {f} ({counts[f]})
              </button>
            ))}
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {loading ? (
          <p>Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="empty">No agreements yet. Create one above.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Company</th>
                  <th>Representative</th>
                  <th>MC #</th>
                  <th>Pricing %</th>
                  <th>Created</th>
                  <th>Signed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className={`status-pill ${row.status.toLowerCase()}`}>
                        {row.status}
                      </span>
                    </td>
                    <td>{row.companyName || "—"}</td>
                    <td>{row.representativeName || "—"}</td>
                    <td>{row.mcNumber || "—"}</td>
                    <td>{row.pricingText || "—"}</td>
                    <td>{new Date(row.createdAt).toLocaleString()}</td>
                    <td>{row.signedAt ? new Date(row.signedAt).toLocaleString() : "—"}</td>
                    <td className="actions">
                      <button type="button" className="btn ghost sm" onClick={() => copyLink(row)}>
                        {copiedId === row.id ? "Copied" : "Copy link"}
                      </button>
                      {row.status === "SIGNED" && (
                        <a className="btn ghost sm" href={`/api/agreements/${row.id}/download`}>
                          Download PDF
                        </a>
                      )}
                      <a className="btn ghost sm" href={`/admin/agreements/${row.id}`}>
                        Details
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

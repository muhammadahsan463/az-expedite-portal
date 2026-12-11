import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveStatus } from "@/lib/status";

export default async function AgreementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const { id } = await params;
  const agreement = await prisma.agreement.findUnique({
    where: { id },
    include: { auditEvents: { orderBy: { createdAt: "desc" } } },
  });
  if (!agreement) notFound();

  const status = resolveStatus(agreement);
  const base = process.env.NEXT_PUBLIC_APP_URL || "";
  const signingUrl = `${base}/sign/${agreement.token}`;

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="eyebrow">Agreement detail</p>
          <h1>{agreement.companyName || "Untitled agreement"}</h1>
          <p className="lede">
            Status: <span className={`status-pill ${status.toLowerCase()}`}>{status}</span>
          </p>
        </div>
        <Link className="btn ghost" href="/admin">
          Back to dashboard
        </Link>
      </header>

      <section className="detail-grid">
        <div className="detail-card">
          <h2>Client</h2>
          <dl>
            <div>
              <dt>Company</dt>
              <dd>{agreement.companyName || "—"}</dd>
            </div>
            <div>
              <dt>Representative</dt>
              <dd>{agreement.representativeName || "—"}</dd>
            </div>
            <div>
              <dt>Title</dt>
              <dd>{agreement.representativeTitle || "—"}</dd>
            </div>
            <div>
              <dt>MC Number</dt>
              <dd>{agreement.mcNumber || "—"}</dd>
            </div>
            <div>
              <dt>Pricing</dt>
              <dd>{agreement.pricingText || "—"}</dd>
            </div>
            <div>
              <dt>Signed at</dt>
              <dd>{agreement.signedAt ? agreement.signedAt.toLocaleString() : "—"}</dd>
            </div>
            <div>
              <dt>Expires</dt>
              <dd>{agreement.expiresAt ? agreement.expiresAt.toLocaleString() : "—"}</dd>
            </div>
          </dl>
          <div className="detail-actions">
            <a className="btn ghost" href={`/sign/${agreement.token}`} target="_blank">
              Open signing page
            </a>
            {status === "SIGNED" && (
              <a className="btn primary" href={`/api/agreements/${agreement.id}/download`}>
                Download signed PDF
              </a>
            )}
          </div>
          <p className="meta break">Signing link: {signingUrl || `/sign/${agreement.token}`}</p>
        </div>

        <div className="detail-card">
          <h2>Audit trail</h2>
          {agreement.auditEvents.length === 0 ? (
            <p className="empty">No events yet.</p>
          ) : (
            <ul className="audit-list">
              {agreement.auditEvents.map((ev) => (
                <li key={ev.id}>
                  <strong>{ev.action}</strong>
                  <span>{ev.createdAt.toLocaleString()}</span>
                  {ev.detail && <p>{ev.detail}</p>}
                  {(ev.ip || ev.userAgent) && (
                    <p className="meta">
                      {ev.ip || "—"} · {ev.userAgent || "—"}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

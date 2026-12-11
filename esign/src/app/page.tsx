import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home-hero">
      <div className="home-card">
        <p className="eyebrow">AZ Expedite LLC</p>
        <h1>Online E-Signature Agreements</h1>
        <p className="lede">
          Create unique signing links for carriers, collect electronic signatures on the Non-Binding
          Service Agreement, and download locked signed PDFs.
        </p>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link className="btn primary" href="/admin">
            Admin dashboard
          </Link>
          <Link className="btn ghost" href="/admin/login">
            Admin login
          </Link>
        </div>
      </div>
    </main>
  );
}

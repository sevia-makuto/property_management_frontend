
import "./AuthLayout.css";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="auth-container">

        <header className="auth-brand">
          <div className="auth-logo">M</div>
          <h1>Manageasy</h1>
          <p>Property management made easier.</p>
        </header>

        <div className="auth-card">
          <div className="auth-heading">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>

        <footer className="auth-footer">
          <p>© {new Date().getFullYear()} Manageasy. All rights reserved.</p>
        </footer>

      </section>
    </main>
  );
}

export default AuthLayout;

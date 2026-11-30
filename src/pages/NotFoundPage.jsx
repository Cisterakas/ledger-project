import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="card empty-state">
      <h2>404 — Page Not Found</h2>
      <p className="muted-text">
        The route you visited does not exist in this React Router configuration.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-primary">
          Return to Dashboard
        </Link>
      </div>
    </section>
  );
}

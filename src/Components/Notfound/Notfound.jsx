import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import EmptyState from "../Brand/EmptyState";
import Button from "../UI/Button";

/**
 * 404 page (PDF p.10, p.22, p.30):
 * Empty-state card 480 centered in the feed column; right rail kept when authenticated.
 */
export default function Notfound() {
  const navigate = useNavigate();
  const { userLogin } = useContext(UserContext);

  const card = (
    <div className="rivu-enter w-full max-w-[480px] mx-auto">
      <EmptyState
        title="Page not found"
        description="Sorry, we couldn’t find the page you’re looking for."
        action={
          <Button variant="primary" size="md" onClick={() => navigate("/")}>
            Back to Feed
          </Button>
        }
      />
    </div>
  );

  if (!userLogin) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4 py-8"
        style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      >
        {card}
      </div>
    );
  }

  return <div className="py-8">{card}</div>;
}

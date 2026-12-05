import React from "react";
import { Link } from "react-router-dom";
import EmptyState from "../Brand/EmptyState";

export default function Notfound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <EmptyState
          title="Page not found"
          description="Sorry, we couldn't find the page you're looking for."
          action={
            <Link
              to="/"
              className="rivu-btn-primary h-10 px-5 inline-flex items-center"
            >
              Back to Feed
            </Link>
          }
        />
      </div>
    </div>
  );
}

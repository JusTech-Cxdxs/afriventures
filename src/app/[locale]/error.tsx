"use client";
import { errorText } from "@/content/error";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap section">
      <h1>{errorText.title}</h1>
      <p className="lead">{errorText.text}</p>
      <p>
        <button type="button" className="button" onClick={reset}>
          {errorText.retry}
        </button>
      </p>
    </div>
  );
}

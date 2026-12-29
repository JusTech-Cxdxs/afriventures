"use client";
import { useEffect, useState } from "react";

/** The year on the visitor's own calendar, so that it moves on without a new build. */
export function Year({ built }: { built: number }) {
  const [year, setYear] = useState(built);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}

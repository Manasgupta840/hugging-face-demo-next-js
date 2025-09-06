"use client";

import GetNeighborhoodSuggestions from "../components/GetNeighborhoodSuggestions";

export default function Page() {
  return (
    <main>
      <h1 className="text-xl font-bold mb-4">Neighborhood Explorer</h1>
      <GetNeighborhoodSuggestions />
    </main>
  );
}

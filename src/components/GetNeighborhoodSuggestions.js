"use client";

import {
  destination,
  neighborhoodRecommendationList,
} from "../recoil/NeighborhoodsDisplayAtoms";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useRecoilState } from "recoil";

export default function GetNeighborhoodSuggestions() {
  const [dest, setDest] = useRecoilState(destination);
  const [suggestions, setSuggestions] = useRecoilState(
    neighborhoodRecommendationList
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateResponse = async () => {
    setError(null);
    setSuggestions([]);
    setLoading(true);

    try {
      const prompt = `Provide the top Neighborhoods in ${dest} for tourists to explore. JSON Object Format: {"rating":"Top Match","title":"...","description":"..."};`;

      const response = await fetch("/api/GPTRequest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`Server error: ${response.status} ${text}`.trim());
      }

      if (!response.body) {
        throw new Error("Response has no body or streaming is not supported.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      // Read stream chunks and parse newline-delimited JSON objects
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Split by newline — server sends one JSON per line (JSON\n)
        const lines = buffer.split("\n");
        // Keep last (possibly partial) line in buffer
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed);
            setSuggestions((prev) => [...prev, parsed]);
          } catch (parseErr) {
            // If parsing fails, skip. Partial lines will be kept in `buffer`.
            console.warn(
              "JSON parse failed for line (skipping):",
              parseErr,
              trimmed
            );
          }
        }
      }

      // Try parsing any remaining data in buffer
      if (buffer.trim()) {
        try {
          const parsed = JSON.parse(buffer.trim());
          setSuggestions((prev) => [...prev, parsed]);
        } catch (err) {
          console.warn("Remaining buffer could not be parsed:", err, buffer);
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
        <TextField
          label="Destination"
          value={dest}
          onChange={(e) => setDest(e.target.value)}
          size="small"
        />
        <Button
          variant="contained"
          onClick={generateResponse}
          disabled={loading}
        >
          {loading ? "Loading..." : "Get Suggestions"}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {suggestions.map((s, i) => (
        <Card key={i} sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6">{s.title}</Typography>
            <Typography variant="subtitle2" color="text.secondary">
              {s.rating}
            </Typography>
            <Typography>{s.description}</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

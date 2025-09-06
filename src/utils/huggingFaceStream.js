export async function HuggingFaceStream(prompt) {
  const HUGGINGFACE_API_KEY = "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";
  const response = await fetch(
    "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: `Provide the top Neighborhoods in ${prompt} for tourists to explore.
                 Respond ONLY in JSON format like:
                 [{"rating":"Top Match","title":"Montmartre","description":"A bohemian hilltop neighborhood with stunning city views."}]`,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`HuggingFace API error: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

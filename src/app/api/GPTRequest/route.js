import { HuggingFaceStream } from "../../../utils/huggingFaceStream";

export async function POST(request) {
  const { prompt } = await request.json();

  if (!prompt) {
    return new Response("No prompt provided", { status: 400 });
  }

  try {
    const data = await HuggingFaceStream(prompt);

    // Hugging Face wraps in [{ summary_text: "..."}]
    let parsed;
    try {
      parsed = JSON.parse(data[0].summary_text);
    } catch {
      parsed = {
        rating: "Top Match",
        title: "Result",
        description: data[0].summary_text,
      };
    }

    return new Response(JSON.stringify(parsed), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("HuggingFace API Error:", err);
    return new Response("Failed to fetch from HuggingFace", { status: 500 });
  }
}

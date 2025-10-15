import { app } from "../graph/index";

export const handleChat = async (body: any) => {
  const userInput = body?.prompt;
  if (!userInput) {
    return {
      status: 400,
      body: { error: "Missing 'prompt' in request body" },
    };
  }
  try {
    const res = await app.invoke(
      { messages: [{ role: "user", content: userInput }] },
      { configurable: { thread_id: "1" } }
    );

    const lastMessage = res.messages[res.messages.length - 1];
    const formatted = formatResponse(lastMessage);

    return { status: 200, body: formatted };
  } catch (error: any) {
    console.error("Chat handler error:", error);
    return {
      status: 500,
      body: { error: error.message || "Internal server error" },
    };
  }
};

function formatResponse(message: any) {
  if (!message) return { type: "error", data: "No message returned." };

  const content = message.content;

  if (Array.isArray(content)) {
    const images = content
      .filter((item: any) => item.type === "image_url")
      .map((item: any) => item.image_url);
    const texts = content
      .filter((item: any) => item.type === "text")
      .map((item: any) => item.text)
      .join("\n");

    return {
      type: images.length > 0 ? "multimodal" : "text",
      text: texts || "Received an image response.",
      images,
    };
  }
  if (typeof content === "string") return { type: "text", text: content };
  if (typeof content === "object") return { type: "json", data: content };

  return { type: "unknown", data: content };
}

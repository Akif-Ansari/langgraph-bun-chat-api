import { serve } from "bun";
import { handleChat } from "./handlers/chat";

serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path === "/chat" && req.method === "POST") {
        const body = await req.json();
        const result = await handleChat(body);
        return new Response(JSON.stringify(result.body), {
          status: result.status,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({
          message: "some error occurred",
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      console.error("Server error:", err);
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
      });
    }
  },
});

console.log("🚀 Server running on http://localhost:3000");

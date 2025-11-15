export default {
  async fetch(req) {
    try {
      const { url } = await req.json();

      if (!url) {
        return new Response(JSON.stringify({
          success: false,
          error: "url is required"
        }), { status: 400 });
      }

      // şəkili çək
      const img = await fetch(url);
      if (!img.ok) {
        return new Response(JSON.stringify({
          success: false,
          error: "image fetch failed"
        }), { status: 400 });
      }

      const buffer = await img.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      // P-HASH (Cloudflare Worker uyğundur)
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      const hex = [...new Uint8Array(hash)]
        .map(x => x.toString(16).padStart(2, "0"))
        .join("");

      return new Response(JSON.stringify({
        success: true,
        hash: hex
      }), { status: 200 });

    } catch (e) {
      return new Response(JSON.stringify({
        success: false,
        error: e.message
      }), { status: 500 });
    }
  }
};

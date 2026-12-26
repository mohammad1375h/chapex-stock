export async function onRequest({ request, env }) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };

  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });

  if (request.method === "OPTIONS") {
    return new Response(null, { headers });
  }

  if (!env.DB) return json({ error: "Database not connected" }, 500);

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/", "");

  try {
    if (request.method === "GET" && path === "categories") {
      const result = await env.DB.prepare(
        "SELECT * FROM categories WHERE is_active=1 ORDER BY name"
      ).all();
      return json(result.results);
    }

    if (request.method === "GET" && path === "products") {
      const result = await env.DB.prepare(
        "SELECT * FROM inventory WHERE 1=1 ORDER BY category_id, name"
      ).all();
      return json(result.results);
    }

    if (request.method === "GET" && path === "summary") {
      const result = await env.DB.prepare(`
        SELECT
          COUNT(*) AS total_products,
          COALESCE(SUM(current_stock),0) AS total_stock,
          SUM(CASE WHEN current_stock <= min_stock THEN 1 ELSE 0 END) AS low_stock
        FROM inventory
      `).first();
      return json(result);
    }

    return json({ error: "Route not found" }, 404);
  } catch (error) {
    return json({ error: error.message }, 500);
  }
}

// Cloudflare Pages only: same-origin proxy to the Supabase SQL judge function.
const UPSTREAM = "https://nzxmpzswpffceptefyjz.supabase.co/functions/v1/sql-judge";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) {
    return Response.json({ error: "Origin not allowed." }, { status: 403 });
  }
  const headers = new Headers();
  for (const name of ["authorization", "apikey", "content-type", "x-client-info"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip);
  return fetch(UPSTREAM + url.search, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
    signal: request.signal,
  });
}

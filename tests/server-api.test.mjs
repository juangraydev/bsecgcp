import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import next from "next";

const responses = {
  "/server/banned-users": { banned_users: [] },
  "/server/status": {
    last_updated: "2026-11-29T14:06:57", source_file: "ServerDisplay.ini",
    users: null, races: { bellato: 6, cora: 0, accretia: 2, total: 8 },
    close: null, abnormal: null, accept: null, main_fps: null, send_fps: null,
  },
  "/server/wealth": { gold: [], dalant: [], totals: { gold: 0, dalant: 0 } },
};

let desktopCalls = 0;
let desktopFailure = false;
let forwardedAuthorization;
let backend;
let desktop;
let frontend;
let app;
let base;

async function listen(server) {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

async function close(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

before(async () => {
  backend = createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    const token = request.headers.authorization;
    response.statusCode = token === "Bearer valid-session" ? 200 : token === "Bearer unavailable" ? 503 : 401;
    response.end("{}");
  });
  desktop = createServer((request, response) => {
    desktopCalls++;
    forwardedAuthorization = request.headers.authorization;
    response.setHeader("Content-Type", "application/json");
    if (desktopFailure) {
      response.statusCode = 503;
      response.end(JSON.stringify({ error: "internal detail" }));
    } else {
      response.end(JSON.stringify(responses[request.url]));
    }
  });
  process.env.API_URL = await listen(backend);
  process.env.DESKTOP_API_URL = await listen(desktop);
  app = next({ dev: false, hostname: "127.0.0.1", port: 0 });
  await app.prepare();
  frontend = createServer(app.getRequestHandler());
  base = await listen(frontend);
});

after(async () => {
  if (frontend) await close(frontend);
  if (app) await app.close();
  if (backend) await close(backend);
  if (desktop) await close(desktop);
});

test("valid sessions can read only the three server endpoints", async () => {
  for (const resource of ["banned-users", "status", "wealth"]) {
    const response = await fetch(`${base}/api/server/${resource}`, { headers: { Cookie: "bsector_session=valid-session" } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), responses[`/server/${resource}`]);
    assert.equal(forwardedAuthorization, undefined);
  }
  const calls = desktopCalls;
  const unknown = await fetch(`${base}/api/server/other`, { headers: { Cookie: "bsector_session=valid-session" } });
  assert.equal(unknown.status, 404);
  assert.equal(desktopCalls, calls);
});

test("missing, invalid, and unverifiable sessions cannot reach the desktop API", async () => {
  const calls = desktopCalls;
  for (const [cookie, expected] of [["", 401], ["bsector_session=invalid", 401], ["bsector_session=unavailable", 503]]) {
    const response = await fetch(`${base}/api/server/status`, { headers: { Cookie: cookie } });
    assert.equal(response.status, expected);
  }
  assert.equal(desktopCalls, calls);
});

test("desktop failures are reported without exposing internal details", async () => {
  desktopFailure = true;
  try {
    const response = await fetch(`${base}/api/server/status`, { headers: { Cookie: "bsector_session=valid-session" } });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { detail: "Server data is unavailable." });
  } finally {
    desktopFailure = false;
  }
});

test("invalid desktop origins fail closed without contacting the desktop API", async () => {
  const original = process.env.DESKTOP_API_URL;
  const calls = desktopCalls;
  process.env.DESKTOP_API_URL = "http://user:password@127.0.0.1:8002";
  try {
    const response = await fetch(`${base}/api/server/status`, { headers: { Cookie: "bsector_session=valid-session" } });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { detail: "Server data API configuration is invalid." });
    assert.equal(desktopCalls, calls);
  } finally {
    process.env.DESKTOP_API_URL = original;
  }
});

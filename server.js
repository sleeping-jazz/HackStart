const http = require("node:http");
const { URL } = require("node:url");

const PORT = process.env.PORT || 3000;

const state = {
  projects: [
    {
      id: 1,
      name: "IdeaSpark",
      description: "A hackathon idea tracker for quick team alignment.",
      status: "active",
      createdAt: new Date().toISOString()
    }
  ],
  teams: [
    {
      id: 1,
      name: "Blue Comets",
      members: ["Ava", "Noah", "Mia"]
    }
  ]
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => {
      data += chunk;
      if (data.length > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function nextId(collection) {
  return collection.length ? Math.max(...collection.map(item => item.id)) + 1 : 1;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
    });
    return res.end();
  }

  if (req.method === "GET" && url.pathname === "/") {
    return sendJson(res, 200, {
      name: "Hackathon Backend Starter",
      message: "Backend is running.",
      endpoints: ["/health", "/projects", "/teams"]
    });
  }

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, {
      ok: true,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === "GET" && url.pathname === "/projects") {
    return sendJson(res, 200, { projects: state.projects });
  }

  if (req.method === "POST" && url.pathname === "/projects") {
    try {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();

      if (!name) {
        return sendJson(res, 400, { error: "Project name is required." });
      }

      const project = {
        id: nextId(state.projects),
        name,
        description,
        status: body.status || "planned",
        createdAt: new Date().toISOString()
      };

      state.projects.push(project);
      return sendJson(res, 201, { project });
    } catch (error) {
      return sendJson(res, 400, { error: error.message });
    }
  }

  if (req.method === "GET" && url.pathname === "/teams") {
    return sendJson(res, 200, { teams: state.teams });
  }

  if (req.method === "POST" && url.pathname === "/teams") {
    try {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const members = Array.isArray(body.members) ? body.members.map(member => String(member).trim()).filter(Boolean) : [];

      if (!name) {
        return sendJson(res, 400, { error: "Team name is required." });
      }

      const team = {
        id: nextId(state.teams),
        name,
        members
      };

      state.teams.push(team);
      return sendJson(res, 201, { team });
    } catch (error) {
      return sendJson(res, 400, { error: error.message });
    }
  }

  return sendJson(res, 404, { error: "Route not found." });
});

server.listen(PORT, () => {
  console.log(`Hackathon backend running at http://localhost:${PORT}`);
});

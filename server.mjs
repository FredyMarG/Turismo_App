/**
 * ============================================================================
 * SERVIDOR FULL-STACK AUTÓNOMO + BASE DE DATOS SQLITE3 — Turismo MEAN — Plataforma Full-Stack de Destinos de Colombia
 * (server.mjs)
 * ============================================================================
 * Propósito:
 *   Servir la aplicación interactiva y exponer los endpoints REST (`/api/*`)
 *   respaldados por SQLite3 nativo (`node:sqlite` -> `database/app.sqlite`).
 *
 * Comentado línea por línea en español.
 * ============================================================================
 */

import http from "node:http"; // Servidor HTTP nativo de Node.js
import { readFile, stat } from "node:fs/promises"; // Lectura asíncrona de archivos estáticos
import { mkdirSync } from "node:fs"; // Creación síncrona de la carpeta database/
import { resolve, extname, dirname } from "node:path"; // Utilidades de rutas
import { fileURLToPath } from "node:url"; // Ruta del módulo actual
import { DatabaseSync } from "node:sqlite"; // Motor SQLite3 nativo integrado en Node.js

const __dirname = dirname(fileURLToPath(import.meta.url)); // Directorio raíz del proyecto
const PORT = Number(process.env.PORT || 3000); // Puerto configurable (3000 por defecto)

// Inicializa la base de datos SQLite3 local del proyecto en `database/app.sqlite`
mkdirSync(resolve(__dirname, "database"), { recursive: true });
const db = new DatabaseSync(resolve(__dirname, "database/app.sqlite"));

// Crea las tablas relacionales del proyecto si aún no existen
db.exec(`
  CREATE TABLE IF NOT EXISTS finanzas_transacciones (
    id INTEGER PRIMARY KEY,
    concepto TEXT NOT NULL,
    monto INTEGER NOT NULL,
    tipo TEXT NOT NULL,
    creado_en TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS kanban_tareas (
    id TEXT PRIMARY KEY,
    texto TEXT NOT NULL,
    columna TEXT NOT NULL DEFAULT 'pendiente',
    orden INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS tienda_pedidos (
    id TEXT PRIMARY KEY,
    cliente TEXT NOT NULL,
    items_json TEXT NOT NULL,
    total INTEGER NOT NULL,
    creado_en TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS portfolio_kv_store (
    clave TEXT PRIMARY KEY,
    valor_json TEXT NOT NULL,
    actualizado_en TEXT NOT NULL
  );
`);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// Crea el servidor HTTP que responde tanto a `/api/*` como a los archivos del proyecto
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const method = (req.method || "GET").toUpperCase();

  // Endpoints de Base de Datos SQLite3 (`/api/*`)
  if (url.pathname.startsWith("/api/")) {
    let body = {};
    if (method !== "GET" && method !== "HEAD") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      if (raw) {
        try { body = JSON.parse(raw); } catch { body = {}; }
      }
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");

    if (url.pathname === "/api/finanzas/transacciones") {
      if (method === "GET") {
        const transacciones = db.prepare("SELECT id, concepto, monto, tipo FROM finanzas_transacciones ORDER BY id ASC").all();
        res.end(JSON.stringify({ ok: true, transacciones }));
        return;
      }
      if (method === "POST") {
        db.prepare("INSERT OR REPLACE INTO finanzas_transacciones (id, concepto, monto, tipo, creado_en) VALUES (?, ?, ?, ?, ?)").run(
          Number(body.id || Date.now()), String(body.concepto || ""), Number(body.monto || 0), String(body.tipo || "ingreso"), new Date().toISOString()
        );
        res.statusCode = 201;
        res.end(JSON.stringify({ ok: true }));
        return;
      }
    }

    if (url.pathname.startsWith("/api/finanzas/transacciones/") && method === "DELETE") {
      const id = Number(url.pathname.split("/").pop());
      db.prepare("DELETE FROM finanzas_transacciones WHERE id = ?").run(id);
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (url.pathname === "/api/kanban/tareas") {
      if (method === "GET") {
        const rows = db.prepare("SELECT * FROM kanban_tareas ORDER BY orden ASC").all();
        if (!rows.length) {
          res.end(JSON.stringify({ ok: false }));
          return;
        }
        const estado = { pendiente: [], progreso: [], completado: [] };
        rows.forEach((r) => estado[r.columna]?.push({ id: r.id, texto: r.texto }));
        res.end(JSON.stringify({ ok: true, estado }));
        return;
      }
      if (method === "PUT" || method === "POST") {
        const estado = body.estado || body;
        db.exec("DELETE FROM kanban_tareas");
        const ins = db.prepare("INSERT INTO kanban_tareas (id, texto, columna, orden) VALUES (?, ?, ?, ?)");
        ["pendiente", "progreso", "completado"].forEach((col) => {
          (estado[col] || []).forEach((t, i) => ins.run(String(t.id), String(t.texto), col, i + 1));
        });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
    }

    if (url.pathname === "/api/tienda/pedidos" && method === "POST") {
      const id = "ORD-" + Date.now().toString().slice(-6);
      db.prepare("INSERT INTO tienda_pedidos (id, cliente, items_json, total, creado_en) VALUES (?, ?, ?, ?, ?)").run(
        id, String(body.cliente || "Cliente"), JSON.stringify(body.items || []), Number(body.total || 0), new Date().toISOString()
      );
      res.statusCode = 201;
      res.end(JSON.stringify({ ok: true, pedido: { id } }));
      return;
    }

    if (url.pathname.startsWith("/api/db/kv/")) {
      const clave = decodeURIComponent(url.pathname.split("/").pop());
      if (method === "GET") {
        const row = db.prepare("SELECT * FROM portfolio_kv_store WHERE clave = ?").get(clave);
        res.end(JSON.stringify({ ok: true, exists: Boolean(row), data: row ? JSON.parse(row.valor_json) : null }));
        return;
      }
      if (method === "POST" || method === "PUT") {
        db.prepare("INSERT OR REPLACE INTO portfolio_kv_store (clave, valor_json, actualizado_en) VALUES (?, ?, ?)").run(
          clave, JSON.stringify(body.data ?? body), new Date().toISOString()
        );
        res.end(JSON.stringify({ ok: true }));
        return;
      }
    }

    res.end(JSON.stringify({ ok: true, engine: "SQLite3 (node:sqlite)" }));
    return;
  }

  // Servidor de archivos estáticos
  let relPath = decodeURIComponent(url.pathname);
  if (relPath === "/") relPath = "/index.html";
  let filePath = resolve(__dirname, "." + relPath);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Acceso denegado");
    return;
  }

  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = resolve(filePath, "index.html");
    const content = await readFile(filePath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end("No encontrado");
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Turismo MEAN — Plataforma Full-Stack de Destinos de Colombia corriendo en http://localhost:${PORT}`);
});

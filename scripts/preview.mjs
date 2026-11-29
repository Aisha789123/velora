import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { createGzip } from "node:zlib";

const root = resolve("out");
const basePath = process.env.VELORA_BASE_PATH || "";
const port = Number(process.env.PORT || 3000);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};
const compressibleFiles = new Set([".html", ".css", ".js", ".json", ".txt", ".svg"]);

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (basePath && pathname !== basePath && !pathname.startsWith(basePath + "/")) throw new Error("Outside preview path");
    const relativePath = pathname.slice(basePath.length).replace(/^\/+/, "");
    const resolvedPath = resolve(root, relativePath || "index.html");
    if (!resolvedPath.startsWith(root + sep)) throw new Error("Outside export");
    const file = await stat(resolvedPath);
    if (!file.isFile()) throw new Error("File missing");
    const extension = extname(resolvedPath);
    const compress = compressibleFiles.has(extension) && /\bgzip\b(?!\s*;\s*q=0(?:\.0*)?(?:,|$))/.test(request.headers["accept-encoding"] || "");
    response.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream",
      ...(compress ? { "Content-Encoding": "gzip" } : { "Content-Length": file.size }),
      ...(compressibleFiles.has(extension) && { Vary: "Accept-Encoding" }),
    });
    if (request.method === "HEAD") return response.end();
    const stream = createReadStream(resolvedPath);
    if (compress) stream.pipe(createGzip()).pipe(response);
    else stream.pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Page not found.");
  }
}).listen(port, "127.0.0.1", () => console.log(`VELORA is at http://127.0.0.1:${port}${basePath}/`));

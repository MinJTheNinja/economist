import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { createServer } from "node:http";

const root = resolve("static-website");
const port = Number(process.env.PORT || 3000);

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function resolvePath(url) {
  const pathname = decodeURIComponent(new URL(url, `http://localhost:${port}`).pathname);
  const requestedPath =
    pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const cleanPath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const target = resolve(join(root, cleanPath));

  if (!target.startsWith(root)) {
    return join(root, "index.html");
  }

  return target;
}

createServer(async (request, response) => {
  const filePath = resolvePath(request.url || "/");

  try {
    const file = await stat(filePath);

    if (!file.isFile()) {
      throw new Error("Not a file");
    }

    response.setHeader("Content-Type", types[extname(filePath)] || "application/octet-stream");
    createReadStream(filePath).pipe(response);
  } catch {
    response.statusCode = 404;
    response.end("Not found");
  }
}).listen(port, () => {
  console.log(`Static website running at http://localhost:${port}`);
});

const http = require("http");
const fs = require("fs");
const path = require("path");

const port = 3000;

const MIME_TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// helper: serve file
function serveFile(res, filePath) {
  const extname = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extname] || "application/octet-stream";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      // jika file tidak ditemukan -> tampilkan 404.html
      if (err.code === "ENOENT") {
        const notFoundPath = path.join(__dirname, "public", "404.html");

        fs.readFile(notFoundPath, (err404, content404) => {
          if (err404) {
            res.writeHead(404, {
              "Content-Type": "text/plain",
            });
            res.end("404 Not Found");
          } else {
            res.writeHead(404, {
              "Content-Type": "text/html",
            });
            res.end(content404, "utf-8");
          }
        });
      } else {
        res.writeHead(500, {
          "Content-Type": "text/plain",
        });
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, {
        "Content-Type": contentType,
      });
      res.end(content);
    }
  });
}

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.url}`);

  let cleanUrl = req.url.split("?")[0];
  cleanUrl = cleanUrl.replace(/\/$/, "");

  let filePath;

  if (cleanUrl === "") {
    filePath = path.join(__dirname, "public", "home.html");
  } else if (cleanUrl === "/manifest.json") {
    filePath = path.join(__dirname, "public", "manifest.json");
  } else if (cleanUrl === "/sw.js") {
    filePath = path.join(__dirname, "public", "sw.js");
  } else if (!path.extname(cleanUrl)) {
    filePath = path.join(__dirname, "public", cleanUrl + ".html");
  } else {
    filePath = path.join(__dirname, "public", cleanUrl);
  }

  serveFile(res, filePath);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`🚀 HTTP Server jalan di:`);
  console.log(`👉 http://localhost:${port}`);
  console.log(`👉 http://192.168.1.20:${port}`);
});

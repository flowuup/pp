// локальный сервер для npm run dev (на Vercel не нужен)
const http = require("http"),
    fs = require("fs"),
    path = require("path");
const types = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".jfif": "image/jpeg",
    ".avif": "image/avif",
    ".webmanifest": "application/manifest+json",
};
http.createServer((req, res) => {
    let name = path
        .normalize(
            decodeURIComponent(
                req.url.split("?")[0],
            ),
        )
        .replace(/^[\\/]+/, "");
    if (!name || name === ".")
        name = "index.html";
    if (name.includes("..")) name = "index.html";
    fs.readFile(
        path.join(__dirname, name),
        (err, data) => {
            if (err) {
                res.writeHead(404);
                return res.end("Not found");
            }
            res.writeHead(200, {
                "Content-Type":
                    (types[path.extname(name)] ||
                        "text/plain") +
                    "; charset=utf-8",
            });
            res.end(data);
        },
    );
}).listen(3000, "127.0.0.1", () =>
    console.log("Откройте http://localhost:3000"),
);

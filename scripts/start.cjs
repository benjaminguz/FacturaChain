// Servidor local: levanta la cadena de prueba y sirve la interfaz en http://localhost:8000
// Rutas: /config.json (dirección del contrato y cuentas), /ethers.js (librería) y los archivos de web/.
const { launch, root } = require("./chain.cjs");
const http = require("http"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const { c, signers } = await launch();
  const config = {
    address: await c.getAddress(),
    accounts: await Promise.all(signers.map((s) => s.getAddress())),
  };
  const routes = {
    "/": "index.html",
    "/index.html": "index.html",
    "/app.js": "app.js",
    "/style.css": "style.css",
    "/factura_demo.txt": "factura_demo.txt",
  };
  http
    .createServer((req, res) => {
      const u = req.url.split("?")[0];
      if (u === "/config.json") {
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify(config));
      }
      if (u === "/ethers.js") {
        res.setHeader("Content-Type", "text/javascript");
        return res.end(
          fs.readFileSync(path.join(root, "node_modules/ethers/dist/ethers.umd.min.js")),
        );
      }
      if (!routes[u]) {
        res.statusCode = 404;
        return res.end("No encontrado");
      }
      res.setHeader(
        "Content-Type",
        u.endsWith(".js")
          ? "text/javascript"
          : u.endsWith(".css")
            ? "text/css"
            : u.endsWith(".txt")
              ? "text/plain"
              : "text/html; charset=utf-8",
      );
      res.end(fs.readFileSync(path.join(root, "web", routes[u])));
    })
    .listen(8000, "127.0.0.1", () =>
      console.log(
        "FacturaChain: http://localhost:8000 — EVM local, fondos ficticios. No cerrar esta terminal.",
      ),
    );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

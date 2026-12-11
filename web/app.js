"use strict";
const $ = (id) => document.getElementById(id),
  states = ["Pendiente", "Aceptada", "Rechazada"],
  zero = "0x" + "0".repeat(40),
  demo = [
    "0x" + "1".padStart(40, "0"),
    "0x" + "2".padStart(40, "0"),
    "0x" + "3".padStart(40, "0"),
  ];
// ===== 1. Datos base =====
// ABI mínimo: solo las funciones del contrato que usa la interfaz (formato legible de ethers).
const abi = [
  "function registrar(bytes32,bytes32,address)",
  "function resolver(bytes32,bool)",
  "function verificar(bytes32,bytes32) view returns(bool)",
  "function facturas(bytes32) view returns(address emisor,address receptor,bytes32 huella,uint256 fecha,uint8 estado)",
  "function total() view returns(uint256)",
];
let provider,
  config,
  accounts = [],
  ready = false;
const simulated = () => $("mode").value === "local",
  actor = () => $("role").value,
  valid = (a) => /^0x[0-9a-f]{40}$/i.test(a) && a.toLowerCase() !== zero;
const store = () => JSON.parse(localStorage.getItem("fc-demo-v2") || "{}"),
  save = (d) => localStorage.setItem("fc-demo-v2", JSON.stringify(d));
// ===== 2. Criptografía y utilidades =====
// SHA-256 en el navegador (WebCrypto): devuelve la huella como 0x + 64 caracteres hex.
async function hash(bytes) {
  return (
    "0x" +
    Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("")
  );
}
// Convierte el folio en bytes32: si no es un hex de 64 caracteres, se hashea el texto.
async function id(v) {
  v = v.trim();
  if (!v) throw Error("Falta el folio");
  if (/^0x[0-9a-f]{64}$/i.test(v)) return v.toLowerCase();
  return hash(new TextEncoder().encode(v));
}
// Lee el archivo seleccionado y devuelve su huella SHA-256 (el archivo nunca sale del navegador).
async function file() {
  const f = $("file").files[0];
  if (!f) throw Error("Selecciona un archivo ficticio");
  return hash(await f.arrayBuffer());
}
// Registro de actividad en pantalla (lo más nuevo arriba).
function log(msg) {
  $("log").textContent =
    new Date().toLocaleTimeString() + " · " + msg + "\n" + $("log").textContent;
}
// ===== 3. Cuentas y roles =====
// Llena el selector con las cuentas de prueba: Emisor A, Receptor B, Tercero C.
function roles() {
  $("role").replaceChildren(
    ...accounts.map(
      (a, i) =>
        new Option(
          ["Emisor A", "Receptor B", "Tercero C"][i] + " · " + a.slice(0, 10) + "…",
          a,
        ),
    ),
  );
  roleChanged();
}
function roleChanged() {
  $("session").textContent = "Sesión sin firmar";
  $("account").textContent = actor() || "Sin conexión";
  $("recipient").value = accounts.find((a) => a !== actor()) || "";
}
function check() {
  if (!ready) throw Error("Conecta el entorno primero");
}
// ===== 4. Conexión al contrato =====
// Lectura: usa el provider. Escritura: usa el signer de la cuenta elegida (firma la transacción).
async function contract(write = false) {
  check();
  return new ethers.Contract(
    config.address,
    abi,
    write ? await provider.getSigner(actor()) : provider,
  );
}
// Lee una factura: del contrato (modo EVM) o de localStorage (modo Simulación).
async function get(k) {
  check();
  if (simulated()) return store()[k];
  const f = await (await contract()).facturas(k);
  return f.emisor === zero
    ? null
    : {
        emisor: f.emisor,
        receptor: f.receptor,
        huella: f.huella,
        fecha: Number(f.fecha),
        estado: Number(f.estado),
      };
}
async function total() {
  check();
  $("count").textContent = simulated()
    ? Object.keys(store()).length
    : String(await (await contract()).total());
}
// ===== 5. Botones =====
// bind(): asocia un botón a una acción, bloquea los controles mientras corre y muestra los errores.
let busy = false;
function bind(n, fn) {
  $(n).onclick = async () => {
    if (busy) return;
    busy = true;
    const controls = [...document.querySelectorAll("button,select,input")];
    controls.forEach((x) => (x.disabled = true));
    try {
      await fn();
    } catch (e) {
      log("Error: " + (e.reason || e.shortMessage || e.message));
    } finally {
      controls.forEach((x) => (x.disabled = false));
      busy = false;
    }
  };
}
// Carga ethers.js desde el servidor local (/ethers.js); si falla, indica abrir iniciar.bat.
function loadEthers() {
  if (window.ethers) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/ethers.js";
    s.onload = resolve;
    s.onerror = () => reject(Error("Inicia iniciar.bat para usar EVM local"));
    document.head.append(s);
  });
}
// Conectar entorno: modo Simulación o EVM local (lee /config.json con dirección del contrato y cuentas).
bind("connect", async () => {
  ready = false;
  if (simulated()) {
    accounts = demo;
    roles();
    $("status").textContent = "Simulación local";
  } else {
    await loadEthers();
    const r = await fetch("/config.json");
    if (!r.ok) throw Error("Servidor local no disponible");
    config = await r.json();
    provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    if (
      (await provider.getNetwork()).chainId !== 31337n ||
      (await provider.getCode(config.address)) === "0x"
    )
      throw Error("Contrato local no disponible");
    accounts = config.accounts;
    roles();
    $("status").textContent = "EVM local · 31337";
    log("Contrato: " + config.address);
  }
  ready = true;
  await total();
  log("Entorno conectado");
});
// Firmar para iniciar: la cuenta firma un mensaje (ECDSA) y se recupera el firmante para compararlo.
bind("sign", async () => {
  check();
  if (simulated()) throw Error("La firma digital requiere el modo EVM local");
  const msg = "FacturaChain | inicio de sesion | " + new Date().toISOString();
  const sig = await provider.send("eth_sign", [
    actor().toLowerCase(),
    ethers.hexlify(ethers.toUtf8Bytes(msg)),
  ]);
  const rec = ethers.verifyMessage(msg, sig);
  const ok = rec.toLowerCase() === actor().toLowerCase();
  $("session").textContent =
    (ok ? "Firma verificada. " : "FIRMA NO COINCIDE. ") +
    "Firmante recuperado: " +
    rec +
    "\nMensaje: " +
    msg +
    "\nFirma: " +
    sig.slice(0, 42) +
    "…";
  log(
    ok
      ? "Inicio firmado y verificado (" + rec.slice(0, 10) + "…)"
      : "Error: la firma no coincide con la cuenta",
  );
});
bind("refresh", total);
// Registrar factura: primero simula la llamada (staticCall) para leer el motivo del require y luego envía.
bind("register", async () => {
  check();
  const k = await id($("folio").value),
    h = await file(),
    r = $("recipient").value.trim();
  if (!valid(r) || r.toLowerCase() === actor().toLowerCase())
    throw Error("Receptor inválido");
  $("hashes").textContent = "ID: " + k + "\nSHA-256: " + h;
  if (simulated()) {
    const d = store();
    if (d[k]) throw Error("Factura duplicada");
    d[k] = {
      emisor: actor(),
      receptor: r.toLowerCase(),
      huella: h,
      fecha: Math.floor(Date.now() / 1000),
      estado: 0,
    };
    save(d);
    log("Registro SIMULADO");
  } else {
    const c = await contract(true);
    try {
      await c.registrar.staticCall(k, h, r);
    } catch (e) {
      throw Error(
        "Rechazado por el contrato: " + (e.reason || e.shortMessage || e.message),
      );
    }
    const tx = await c.registrar(k, h, r);
    const receipt = await tx.wait();
    log("Confirmada · bloque " + receipt.blockNumber + " · " + tx.hash);
  }
  $("lookup").value = $("folio").value;
  await total();
});
// Verificar integridad: compara la huella del archivo con la registrada.
bind("verify", async () => {
  check();
  const k = await id($("folio").value),
    h = await file();
  $("hashes").textContent = "ID: " + k + "\nSHA-256: " + h;
  const ok = simulated()
    ? (await get(k))?.huella === h
    : await (await contract()).verificar(k, h);
  log(ok ? "Integridad: coincide" : "Integridad: no coincide o no existe");
});
// Consultar estado de la factura.
async function read() {
  const f = await get(await id($("lookup").value));
  $("result").textContent = f
    ? "Estado: " +
      states[f.estado] +
      "\nEmisor: " +
      f.emisor +
      "\nReceptor: " +
      f.receptor +
      "\nHuella: " +
      f.huella +
      "\nFecha: " +
      new Date(f.fecha * 1000).toLocaleString()
    : "Factura inexistente";
}
bind("read", read);
// Resolver: aceptar o rechazar. Solo el receptor puede y solo una vez.
async function resolve(accept) {
  check();
  const k = await id($("lookup").value);
  if (simulated()) {
    const d = store(),
      f = d[k];
    if (!f) throw Error("Factura inexistente");
    if (f.receptor.toLowerCase() !== actor().toLowerCase()) throw Error("Solo receptor");
    if (f.estado !== 0) throw Error("Ya resuelta");
    f.estado = accept ? 1 : 2;
    save(d);
    log("Resolución SIMULADA");
  } else {
    const c = await contract(true);
    try {
      await c.resolver.staticCall(k, accept);
    } catch (e) {
      throw Error(
        "Rechazado por el contrato: " + (e.reason || e.shortMessage || e.message),
      );
    }
    const tx = await c.resolver(k, accept);
    const receipt = await tx.wait();
    log("Confirmada · bloque " + receipt.blockNumber + " · " + tx.hash);
  }
  await read();
}
bind("accept", () => resolve(true));
bind("reject", () => resolve(false));
$("role").onchange = roleChanged;
$("mode").onchange = () => {
  ready = false;
  accounts = [];
  roles();
  $("status").textContent = "Sin conexión";
  $("count").textContent = "—";
  $("result").textContent = "Sin consulta";
};

if (location.hostname !== "localhost" && location.hostname !== "127.0.0.1")
  $("mode").value = "local";

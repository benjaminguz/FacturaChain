// Pruebas del módulo complementario CredencialParticipante (EVM local)
const fs = require("fs"),
  path = require("path"),
  solc = require("solc"),
  ganache = require("ganache"),
  { ethers } = require("ethers");
const root = path.resolve(__dirname, "..");
function compile() {
  const src = fs.readFileSync(
    path.join(root, "contracts/CredencialParticipante.sol"),
    "utf8",
  );
  const out = JSON.parse(
    solc.compile(
      JSON.stringify({
        language: "Solidity",
        sources: { "C.sol": { content: src } },
        settings: {
          evmVersion: "shanghai",
          outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
        },
      }),
    ),
  );
  if (out.errors?.some((e) => e.severity === "error"))
    throw Error(out.errors.map((e) => e.formattedMessage).join("\n"));
  return out.contracts["C.sol"].CredencialParticipante;
}
const motivo = (e) => e.reason || e.shortMessage || e.message;
(async () => {
  const node = ganache.server({
    chain: { chainId: 31337, hardfork: "shanghai" },
    wallet: { totalAccounts: 5 },
    logging: { quiet: true },
  });
  await node.listen(8546, "127.0.0.1");
  const res = [];
  const caso = (n, esp, obt, ok) => {
    console.log(`[${ok ? "PASS" : "FAIL"}] ${n}  ->  ${obt}`);
    res.push(ok);
  };
  try {
    const p = new ethers.JsonRpcProvider("http://127.0.0.1:8546");
    const s = await p.listAccounts();
    const a = await Promise.all(s.map((x) => x.getAddress()));
    const art = compile();
    const c = await new ethers.ContractFactory(
      art.abi,
      art.evm.bytecode.object,
      s[0],
    ).deploy([a[0], a[1], a[2]]);
    await c.waitForDeployment();
    const cand = a[3];
    const rech = async (n, esp, fn) => {
      try {
        await fn();
        caso(n, "rechazo " + esp, "NO fue rechazada", false);
      } catch (e) {
        const m = motivo(e);
        caso(n, "rechazo " + esp, "rechazada: " + m, m.includes(esp));
      }
    };
    caso(
      "C1 Despliegue con 3 miembros",
      "totalMiembros = 3",
      String(await c.totalMiembros()),
      (await c.totalMiembros()) === 3n,
    );
    await rech("C2 Un no miembro propone", "Solo miembros", () =>
      c.connect(s[4]).proponer.staticCall(cand),
    );
    await (await c.proponer(cand)).wait();
    caso(
      "C3 Un miembro propone acreditar al candidato",
      "solicitud 0 creada",
      `solicitudes[0].candidato = ${(await c.solicitudes(0)).candidato.slice(0, 10)}…`,
      (await c.solicitudes(0)).candidato === cand,
    );
    await (await c.votar(0)).wait();
    caso(
      "C4 Primer voto (1 de 3, no alcanza mayoría)",
      "balanceOf = 0",
      String(await c.balanceOf(cand)),
      (await c.balanceOf(cand)) === 0n,
    );
    await rech("C5 El mismo miembro vota dos veces", "Ya voto", () =>
      c.votar.staticCall(0),
    );
    await rech("C6 Un no miembro vota", "Solo miembros", () =>
      c.connect(s[4]).votar.staticCall(0),
    );
    await (await c.connect(s[1]).votar(0)).wait();
    caso(
      "C7 Segundo voto (2 de 3, mayoría simple)",
      "credencial emitida, balanceOf = 1",
      String(await c.balanceOf(cand)),
      (await c.balanceOf(cand)) === 1n,
    );
    await rech("C8 Votar una solicitud ya cerrada", "Solicitud cerrada", () =>
      c.connect(s[2]).votar.staticCall(0),
    );
    await rech("C9 Proponer a quien ya está acreditado", "Ya acreditado", () =>
      c.proponer.staticCall(cand),
    );
    const noTransfer = art.abi.filter(
      (f) => f.type === "function" && /transfer/i.test(f.name),
    ).length;
    caso(
      "C10 La credencial no es transferible",
      "0 funciones de transferencia en el ABI",
      `${noTransfer} funciones`,
      noTransfer === 0,
    );
  } finally {
    await node.close();
  }
  const ok = res.filter(Boolean).length;
  console.log(`\nRESUMEN: ${ok}/${res.length} casos correctos`);
  process.exit(ok === res.length ? 0 : 1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

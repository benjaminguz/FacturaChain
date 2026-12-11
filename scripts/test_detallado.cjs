// Pruebas detalladas: imprime cada caso con su resultado y el motivo del revert
const { launch } = require("./chain.cjs");
const { ethers } = require("ethers");
function motivo(e) {
  return e.reason || e.shortMessage || e.message;
}
(async () => {
  const { node, c, signers } = await launch();
  const out = [];
  const caso = (n, esp, res, ok) => {
    console.log(`[${ok ? "PASS" : "FAIL"}] ${n}  ->  ${res}`);
    out.push(ok);
  };
  try {
    const emisor = await signers[0].getAddress(),
      receptor = await signers[1].getAddress(),
      tercero = await signers[2].getAddress();
    const id = ethers.id("DEMO-001"),
      h = ethers.id("documento"),
      id2 = ethers.id("DEMO-002");
    console.log(
      "Contrato desplegado en",
      await c.getAddress(),
      "| cuentas de prueba: emisor",
      emisor.slice(0, 10),
      "receptor",
      receptor.slice(0, 10),
      "tercero",
      tercero.slice(0, 10),
    );
    let tx = await c.registrar(id, h, receptor);
    let r = await tx.wait();
    caso(
      "01 Registrar factura DEMO-001",
      "evento Registrada",
      `bloque ${r.blockNumber}, evento ${r.logs.length ? "Registrada" : "ninguno"}`,
      r.logs.length === 1,
    );
    caso("02 Consultar total", "1", String(await c.total()), (await c.total()) === 1n);
    caso(
      "03 Verificar huella igual",
      "true",
      String(await c.verificar(id, h)),
      (await c.verificar(id, h)) === true,
    );
    caso(
      "04 Verificar huella distinta",
      "false",
      String(await c.verificar(id, ethers.id("alterado"))),
      (await c.verificar(id, ethers.id("alterado"))) === false,
    );
    const probar = async (n, esp, fn) => {
      try {
        await fn();
        caso(n, "rechazo " + esp, "NO fue rechazada", false);
      } catch (e) {
        const m = motivo(e);
        caso(n, "rechazo " + esp, "rechazada: " + m, m.includes(esp));
      }
    };
    await probar("05 Registrar ID duplicado", "Factura duplicada", () =>
      c.registrar.staticCall(id, h, receptor),
    );
    await probar("06 Registrar con datos vacios (id=0)", "Datos invalidos", () =>
      c.registrar.staticCall(ethers.ZeroHash, h, receptor),
    );
    await probar("07 Registrar con receptor = emisor", "Receptor invalido", () =>
      c.registrar.staticCall(id2, h, emisor),
    );
    await probar("08 Emisor intenta resolver su propia factura", "Solo receptor", () =>
      c.resolver.staticCall(id, true),
    );
    await probar("09 Tercero intenta resolver", "Solo receptor", () =>
      c.connect(signers[2]).resolver.staticCall(id, true),
    );
    await probar("10 Resolver factura inexistente", "Factura inexistente", () =>
      c.connect(signers[1]).resolver.staticCall(ethers.id("NO-EXISTE"), true),
    );
    tx = await c.connect(signers[1]).resolver(id, true);
    r = await tx.wait();
    let f = await c.facturas(id);
    caso(
      "11 Receptor acepta la factura",
      "estado 1 (Aceptada)",
      `estado ${f.estado}, bloque ${r.blockNumber}`,
      f.estado === 1n,
    );
    await probar("12 Resolver por segunda vez", "Ya resuelta", () =>
      c.connect(signers[1]).resolver.staticCall(id, false),
    );
    await (await c.registrar(id2, h, receptor)).wait();
    await (await c.connect(signers[1]).resolver(id2, false)).wait();
    f = await c.facturas(id2);
    caso(
      "13 Receptor rechaza DEMO-002",
      "estado 2 (Rechazada)",
      `estado ${f.estado}`,
      f.estado === 2n,
    );
    caso("14 Total final", "2", String(await c.total()), (await c.total()) === 2n);
  } finally {
    await node.close();
  }
  const ok = out.filter(Boolean).length;
  console.log(`\nRESUMEN: ${ok}/${out.length} casos correctos`);
  process.exit(ok === out.length ? 0 : 1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

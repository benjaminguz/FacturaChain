const { launch } = require("./chain.cjs");
const assert = require("node:assert/strict");
const { ethers } = require("ethers");
(async () => {
  const { node, c, signers } = await launch();
  try {
    const a = await signers[1].getAddress(),
      id = ethers.id("DEMO-001"),
      h = ethers.id("documento"),
      id2 = ethers.id("DEMO-002");
    await (await c.registrar(id, h, a)).wait();
    assert.equal(await c.total(), 1n);
    assert.equal((await c.facturas(id)).estado, 0n);
    assert.equal(await c.verificar(id, h), true);
    assert.equal(await c.verificar(id, ethers.id("alterado")), false);
    await assert.rejects(c.registrar.staticCall(id, h, a));
    await assert.rejects(c.resolver.staticCall(id, true));
    await (await c.connect(signers[1]).resolver(id, true)).wait();
    assert.equal((await c.facturas(id)).estado, 1n);
    await assert.rejects(c.connect(signers[1]).resolver.staticCall(id, false));
    await (await c.registrar(id2, h, a)).wait();
    await (await c.connect(signers[1]).resolver(id2, false)).wait();
    assert.equal((await c.facturas(id2)).estado, 2n);
    console.log(
      "PASS: registro, consulta, integridad, duplicado, permisos, aceptación, resolución única y rechazo",
    );
  } finally {
    await node.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

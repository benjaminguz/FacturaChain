const fs = require("fs"),
  path = require("path"),
  solc = require("solc"),
  ganache = require("ganache"),
  { ethers } = require("ethers");
const root = path.resolve(__dirname, "..");
// Compila contracts/FacturaChain.sol con solc (Solidity 0.8.24) y devuelve ABI + bytecode.
function compile() {
  const source = fs.readFileSync(path.join(root, "contracts/FacturaChain.sol"), "utf8");
  const out = JSON.parse(
    solc.compile(
      JSON.stringify({
        language: "Solidity",
        sources: { "FacturaChain.sol": { content: source } },
        settings: {
          evmVersion: "shanghai",
          outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
        },
      }),
    ),
  );
  if (out.errors?.some((e) => e.severity === "error"))
    throw Error(out.errors.map((e) => e.formattedMessage).join("\n"));
  return out.contracts["FacturaChain.sol"].FacturaChain;
}
// Levanta Ganache (EVM local, 3 cuentas ficticias, chainId 31337), compila y despliega el contrato.
async function launch() {
  const node = ganache.server({
    chain: { chainId: 31337, hardfork: "shanghai" },
    wallet: { totalAccounts: 3 },
    logging: { quiet: true },
  });
  await node.listen(8545, "127.0.0.1");
  try {
    const p = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const artifact = compile();
    const signers = await p.listAccounts();
    const c = await new ethers.ContractFactory(
      artifact.abi,
      artifact.evm.bytecode.object,
      signers[0],
    ).deploy();
    await c.waitForDeployment();
    return { node, p, c, signers, artifact };
  } catch (e) {
    await node.close();
    throw e;
  }
}
module.exports = { launch, root };

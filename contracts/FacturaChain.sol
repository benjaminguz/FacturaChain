// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract FacturaChain {
    enum Estado { Pendiente, Aceptada, Rechazada }
    struct Factura {
        address emisor;
        address receptor;
        bytes32 huella;
        uint256 fecha;
        Estado estado;
    }
    mapping(bytes32 => Factura) public facturas;
    bytes32[] public ids;
    event Registrada(bytes32 indexed id, address indexed emisor, address indexed receptor);
    event Resuelta(bytes32 indexed id, Estado estado);

    function registrar(bytes32 id, bytes32 huella, address receptor) external {
        require(id != bytes32(0) && huella != bytes32(0), "Datos invalidos");
        require(receptor != address(0) && receptor != msg.sender, "Receptor invalido");
        require(facturas[id].emisor == address(0), "Factura duplicada");
        facturas[id] = Factura(msg.sender, receptor, huella, block.timestamp, Estado.Pendiente);
        ids.push(id);
        emit Registrada(id, msg.sender, receptor);
    }
    function resolver(bytes32 id, bool aceptar) external {
        Factura storage f = facturas[id];
        require(f.emisor != address(0), "Factura inexistente");
        require(msg.sender == f.receptor, "Solo receptor");
        require(f.estado == Estado.Pendiente, "Ya resuelta");
        f.estado = aceptar ? Estado.Aceptada : Estado.Rechazada;
        emit Resuelta(id, f.estado);
    }
    function verificar(bytes32 id, bytes32 huella) external view returns (bool) {
        return facturas[id].emisor != address(0) && facturas[id].huella == huella;
    }
    function total() external view returns (uint256) { return ids.length; }
}

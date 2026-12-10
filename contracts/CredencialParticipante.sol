// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Módulo complementario (diseño de fase 2) para FacturaChain.
/// Credencial NO transferible: no existe ninguna función para transferirla.
/// Gobernanza mínima tipo DAO: los miembros fundadores votan y, con mayoría
/// simple, una dirección queda acreditada como participante.
/// No maneja dinero ni tiene valor económico.
contract CredencialParticipante {
    struct Solicitud { address candidato; uint256 votos; bool ejecutada; }

    mapping(address => bool) public esMiembro;
    uint256 public totalMiembros;
    mapping(address => bool) public acreditado;
    Solicitud[] public solicitudes;
    mapping(uint256 => mapping(address => bool)) public yaVoto;

    event SolicitudCreada(uint256 indexed id, address indexed candidato);
    event Acreditado(address indexed participante, uint256 indexed id);

    constructor(address[] memory miembros) {
        require(miembros.length >= 3, "Minimo 3 miembros");
        for (uint256 i = 0; i < miembros.length; i++) {
            require(miembros[i] != address(0) && !esMiembro[miembros[i]], "Miembro invalido");
            esMiembro[miembros[i]] = true;
        }
        totalMiembros = miembros.length;
    }

    function proponer(address candidato) external returns (uint256 id) {
        require(esMiembro[msg.sender], "Solo miembros");
        require(candidato != address(0), "Candidato invalido");
        require(!acreditado[candidato], "Ya acreditado");
        solicitudes.push(Solicitud(candidato, 0, false));
        id = solicitudes.length - 1;
        emit SolicitudCreada(id, candidato);
    }

    function votar(uint256 id) external {
        require(esMiembro[msg.sender], "Solo miembros");
        require(id < solicitudes.length, "Solicitud inexistente");
        Solicitud storage s = solicitudes[id];
        require(!s.ejecutada, "Solicitud cerrada");
        require(!yaVoto[id][msg.sender], "Ya voto");
        yaVoto[id][msg.sender] = true;
        s.votos += 1;
        if (s.votos * 2 > totalMiembros) {      // mayoría simple
            s.ejecutada = true;
            acreditado[s.candidato] = true;
            emit Acreditado(s.candidato, id);
        }
    }

    /// 1 si la dirección tiene credencial, 0 si no (estilo token, sin transferencia).
    function balanceOf(address a) external view returns (uint256) {
        return acreditado[a] ? 1 : 0;
    }
}

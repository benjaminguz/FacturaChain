# FacturaChain 2.0
Prototipo académico de integridad documental (BCY0010 Fundamentos de Blockchain, Duoc UC). No usa dinero real ni facturas reales.

## Qué hace
Registra la **huella SHA-256** de una factura ficticia en un contrato inteligente, permite **verificar** si un archivo coincide con lo registrado y deja que **solo el receptor designado** acepte o rechace la factura, una única vez. Se guardan solo huella, direcciones, fecha y estado; nunca el archivo.

## Arranque en Windows
1. Instalar Node.js LTS desde https://nodejs.org/ si `node -v` no funciona.
2. Extraer el ZIP. Doble clic en `iniciar.bat` (la primera vez descarga dependencias; requiere Internet).
3. Abrir http://localhost:8000, elegir **EVM local** y pulsar **Conectar entorno**. Ganache crea tres cuentas ficticias y despliega el contrato `contracts/FacturaChain.sol` (el mismo que se probó en Remix).
4. Pulsar **Firmar para iniciar**: la cuenta firma un mensaje y la interfaz recupera la dirección del firmante para comprobar que coincide (ECDSA).
5. Descargar el archivo de ejemplo, seleccionarlo y **Registrar factura** (DEMO-001, Emisor A → Receptor B). Luego **Verificar documento** y **Consultar estado**.
6. Cambiar a **Receptor B**, firmar de nuevo y pulsar **Aceptar**. La consola muestra hash y bloque de cada transacción. Un segundo intento de resolver es rechazado con el motivo "Ya resuelta".
7. No cerrar la terminal mientras se usa. El estado de la EVM local se reinicia al cerrarla.

## Pruebas automáticas (cerrar el servidor antes)
| Comando | Qué prueba | Resultado verificado |
|---|---|---|
| `npm test` | Flujo básico | PASS |
| `npm run test:detallado` | 14 casos del contrato principal (registro, integridad, duplicado, datos inválidos, permisos, inexistente, aceptar, segunda resolución, rechazar) | 14/14 |
| `npm run test:credencial` | 10 casos del módulo complementario de credencial y votación | 10/10 |

Resultados obtenidos al ejecutar los tres comandos con Node.js 22 sobre este mismo código. Se recomienda repetirlos en el PC propio y conservar la captura.

## Remix
`contracts/FacturaChain.sol` no se modificó respecto de la versión probada en Remix VM; las capturas de Remix siguen siendo evidencia de ese contrato. El despliegue automático de Ganache es independiente de Remix VM: las facturas de uno no aparecen en el otro.

## Módulo complementario (diseño de fase 2)
`contracts/CredencialParticipante.sol`: credencial **no transferible** (sin función de transferencia) con votación por mayoría simple de miembros fundadores. Está implementado y probado en EVM local, pero **no está integrado** en `FacturaChain.sol` ni se probó en Remix. La integración futura sería que `registrar` exija que el emisor tenga credencial.

## Publicación
Subir esta carpeta a un repositorio GitHub (sin `node_modules`, secretos ni facturas reales). Activar GitHub Pages desde Settings > Pages > Deploy from a branch (main / root). `index.html` redirige a `web/`. En Pages solo funciona el modo **Simulación** (sin blockchain); para la demostración con EVM ejecutar `iniciar.bat` localmente. La URL pública es una simulación y así debe declararse.

## Arquitectura y alcance
HTML/CSS/JS → ethers → JSON-RPC local → Ganache/EVM → Solidity. El SHA-256 se calcula en el navegador. Los eventos `Registrada` y `Resuelta` permiten auditoría.

Límites declarados:
- Un hash comprueba coincidencia, no validez tributaria ni identidad legal del emisor.
- No hay oráculo ni integración con el SII; se propone como trabajo futuro.
- La EVM local es un solo nodo: no demuestra consenso distribuido real.
- La firma de las cuentas de prueba la realiza el nodo local; no equivale a firma electrónica avanzada (Ley 19.799).
- Cualquier dirección puede registrar como emisor; la lista de emisores acreditados es mejora pendiente (la cubriría el módulo de credencial).
- Riesgos en redes reales: pérdida de claves, metadatos públicos, errores del contrato y dependencia de fuentes externas.

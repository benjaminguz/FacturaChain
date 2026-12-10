# Registro de pruebas
Resultados verificados al ejecutar `npm run test:detallado` y `npm run test:credencial` (EVM local con Ganache, Node.js 22). Las filas de Remix corresponden a las capturas del alumno incluidas en el informe.

## Contrato principal FacturaChain
| # | Caso | Esperado | Resultado | Evidencia |
|---|---|---|---|---|
| 1 | Registrar | evento Registrada | PASS | Remix (captura) y test:detallado |
| 2 | Consultar total | 1 | PASS | Remix y test:detallado |
| 3 | Verificar huella igual | true | PASS | Remix y test:detallado |
| 4 | Verificar huella distinta | false | PASS | Remix y test:detallado |
| 5 | ID duplicado | Factura duplicada | PASS | test:detallado e interfaz web |
| 6 | Datos vacíos (id = 0) | Datos invalidos | PASS | test:detallado |
| 7 | Receptor igual al emisor | Receptor invalido | PASS | test:detallado |
| 8 | Emisor intenta resolver | Solo receptor | PASS | test:detallado e interfaz web |
| 9 | Tercero intenta resolver | Solo receptor | PASS | test:detallado |
| 10 | Resolver factura inexistente | Factura inexistente | PASS | test:detallado |
| 11 | Receptor acepta | estado 1 | PASS | Remix y test:detallado |
| 12 | Resolver por segunda vez | Ya resuelta | PASS | Remix (revert) e interfaz web |
| 13 | Receptor rechaza | estado 2 | PASS | test:detallado |
| 14 | Total final | 2 | PASS | test:detallado |

## Módulo CredencialParticipante (no integrado, no probado en Remix)
10 casos, 10/10 PASS en `npm run test:credencial`.

## Interfaz web (EVM local)
Flujo comprobado: conectar, firmar para iniciar (firmante recuperado coincide), registrar, verificar con archivo original (coincide), verificar con archivo alterado (no coincide), duplicado rechazado, emisor rechazado al resolver, receptor acepta, segunda resolución rechazada.

## No probado
Despliegue en red pública o testnet; Remix para los casos 5-10 y 13-14 (cubiertos por pruebas automáticas); integración con SII; firma electrónica avanzada.

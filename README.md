# FacturaChain 2.0
Prototipo académico de integridad documental. No usa dinero real ni facturas reales.

## Arranque en Windows
1. Instalar Node.js LTS desde https://nodejs.org/ si `node -v` no funciona.
2. Extraer el ZIP. Doble clic en `iniciar.bat`. La primera ejecución descarga dependencias de npm (requiere Internet).
3. Abrir http://localhost:8000. Elegir EVM local, pulsar Conectar entorno. Ganache crea tres cuentas ficticias y despliega automáticamente el mismo contrato probado en Remix. La cuenta seleccionada firma mediante el nodo local de desarrollo; no requiere MetaMask ni claves privadas personales.
4. Descargar el archivo de ejemplo desde la interfaz, seleccionarlo y registrar DEMO-001 con Emisor A y receptor B precargado. Verificar y consultar. Cambiar a Receptor B y aceptar. La consola muestra hash y bloque de la transacción. No cerrar la terminal mientras se usa. El estado EVM se reinicia al cerrar el proceso.
5. Para pruebas automáticas, cerrar el servidor y ejecutar `npm test` en la carpeta raíz. No se han podido ejecutar aquí por falta de acceso a npm. JavaScript pasó `node --check`.

## Remix
El archivo contracts/FacturaChain.sol se conserva sin cambios. El despliegue automático es independiente de Remix VM: las facturas previas no se trasladan. No necesitas borrar ni modificar tu contrato de Remix. Las capturas anteriores siguen siendo evidencia de ese contrato.

## Publicación
Subir el contenido de esta carpeta a un repositorio GitHub (no subir node_modules, secretos, ni facturas reales). Activar GitHub Pages desde Settings > Pages > Deploy from a branch, main / root. El index.html raíz redirige a web/. En Pages seleccionar Simulación y conectar; no ejecuta el nodo local de otro PC. Para una demostración EVM ejecutar iniciar.bat localmente. Declarar que la URL pública es simulada, no afirmar integración remota. Si el docente exige DApp on-chain accesible públicamente, falta un despliegue compartido de prueba autorizado por el curso.

## Arquitectura y alcance
HTML/CSS/JS → ethers → JSON-RPC local → Ganache/EVM → Solidity. SHA-256 del archivo y del folio se calcula en el navegador; se almacena solo el hash, direcciones, fecha y estado. Los eventos permiten auditoría. Un hash comprueba coincidencia, no validez tributaria ni identidad legal. No hay token propio ni DAO: se propone gobernanza de participantes y eventual token no transferible de acreditación, no implementado. Un futuro servicio autorizado podría consultar SII y aportar un resultado verificable; no se ha implementado oráculo ni acceso SII. La EVM local no demuestra consenso distribuido real. Riesgos: pérdida de claves en redes reales, metadatos públicos, errores del contrato y dependencia de fuentes externas. La firma de transacciones locales la realiza el nodo con cuentas de prueba; no equivale a firma electrónica avanzada chilena.

> Nota: la defensa oral fue reemplazada por un video explicativo. Los indicadores de la rúbrica siguen siendo la referencia.

# Guía de elaboración y defensa (no informe final)
La pauta exige 80% de elaboración humana del informe. Escribir con palabras propias, adjuntar pruebas reales y declarar asistencia de IA. No afirmar resultados no obtenidos.

## Informe: completar con el equipo
1. Resumen ejecutivo: 200 palabras sobre necesidad, solución, implementación y resultados verificados.
2. Introducción: fraude documental, duplicidad, confianza entre organizaciones; blockchain no verifica por sí sola la verdad de una factura.
3. Ruta de decisiones: comparar base de datos centralizada con Ethereum; justificar costes, privacidad y dependencia de terceros.
4. Desarrollo A: Solidity, Remix, SHA-256, proveedor de pruebas, interfaz web; comparar alternativas. B: diseñar -> compilar -> desplegar -> registrar -> verificar -> resolver -> probar. C: documentar resultados y errores reales.
5. Conclusiones propias: beneficios y límites observados.
6. Bibliografía APA 7: consultar documentación oficial de Solidity, Ethereum, Remix y normativa chilena vigente; anotar fechas y fuentes realmente consultadas.
7. Declaración veraz de autoría y asistencia de IA.

## Indicadores
- IE1 (4%): confianza digital, doble gasto como problema histórico; duplicación de identificadores es una analogía, no doble gasto monetario.
- IE2 (4%): SHA-256 de archivo; firma de transacciones por cuentas; diferencia entre cifrado simétrico y asimétrico; hash no es cifrado.
- IE3 (4%): nodos P2P, disponibilidad, consenso; Remix VM es simulación de un nodo, no red descentralizada real.
- IE4 (4%): bloques, hashes, árboles de Merkle; Bitcoin usa UTXO, Ethereum usa cuentas y estructuras autenticadas; no confundir.
- IE5 (10%): transacciones de prueba, cuentas, firmas, claves públicas y privadas; mostrar recibos de Remix.
- IE6 (10%): interfaz -> proveedor -> contrato -> red. No hay token transferible ni DAO implementado. Propuesta futura: credencial no transferible de recepción, sin valor económico, justificando necesidad y permisos. Este criterio queda parcialmente cubierto.
- IE7 (30%): registrar, verificar, resolver; participantes, estado, permisos, eventos, duplicados. Probar compilación y ejecución.
- IE8 (10%): riesgo de datos falsos, privacidad, pérdida de acceso, costes; oportunidad de auditoría; evaluar la propuesta de credencial y su sostenibilidad.
- IE9 (5%): oráculo opcional para comprobar estado tributario mediante fuente autorizada; no implementado, justificar riesgos de datos externos y confianza en proveedor. No afirmar integración con SII.
- IE10 (15%): trazabilidad de recepción, prueba de integridad, comparación con una base central; demostrar resultados reales.
- IE11 (4%): revisar leyes chilenas vigentes de datos personales e infraestructura crítica; no guardar RUT, montos ni archivos reales en cadena; los hashes también pueden permitir correlación. Revisar aplicabilidad y límites antes de afirmar cumplimiento.

## Pitch NABC — 5 minutos por equipo
0:00–0:40 Necesidad: documentos alterados, duplicados, desacuerdo entre participantes.
0:40–3:00 Enfoque: diagrama, pila tecnológica, ruta crítica, código registrar/resolver, demostración.
3:00–4:00 Beneficios: integridad, estados, control de permisos y auditoría con eventos.
4:00–5:00 Competencia: base central, riesgos, normativa, límites del prototipo.
Todos los integrantes participan y responden individualmente. Adaptar a los resultados realmente observados.

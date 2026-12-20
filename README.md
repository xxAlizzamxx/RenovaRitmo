# Renova Ritmo · Trustless Work

Una organización de Barranquilla quiere que sus jornadas de reciclaje tengan música. Los tambores se retrasan, pero el parlante ya llegó. **¿Se puede pagar el sonido sin adelantar el dinero para los tambores?** En Renova Ritmo, cada entrega tiene su propio presupuesto, soporte, aprobación y pago.

## Demo actual · API REST de Trustless Work

[Guion y recorrido para grabar](VIDEO.md) · [Contrato REST en Testnet](https://stellar.expert/explorer/testnet/contract/CDGVZFWFEB3FLDMLTEI3ICB7ZGDI76SAOIMCUUPDCESUQDA4LNIXGF7V) · [Informe REST descargable](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/ensayo-rest.html) · [Soportes sintéticos e identificadores](demo/ensayo-rest.json)

El ensayo de Tambores para el cambio utiliza USDC de Testnet. Se depositaron 100 unidades y se pagaron los hitos en el orden 2, 1 y 3. El saldo pasó de 100 a 75, 25 y 0. El colectivo recibió 99,7 y la comisión fue 0,3. La equivalencia con pesos es ilustrativa. Los ejemplos históricos en XLM que siguen más abajo corresponden a otros contratos.

- `npm start` sirve el proyecto. Con TRUSTLESS_WORK_API_KEY en .env las campañas nuevas usan REST. Sin clave, o con TRUSTLESS_WORK_REST=off, la publicación se hace directamente por RPC en XLM. Una campaña creada con USDC sigue necesitando la clave. Reinicia después de cambiar .env.
- `/jurado-rest` muestra la reproducción guardada de USDC sin firmar. `npm run jurado` inicia otra sesión guiada en el puerto 4287. Los pasos en vivo crean movimientos de prueba. El botón de ensayo guardado muestra una ejecución anterior.
- `npm run testnet:rest` crea un expediente aislado, prepara las cuentas, abre líneas de confianza y obtiene USDC de prueba mediante una operación de cambio limitada a 15 XLM de Testnet por USDC como máximo. Requiere Friendbot, liquidez de prueba, REST, RPC y Horizon disponibles. No envíes fondos reales. `npm run video` abre la última instancia REST cerrada en el puerto 4182.
- `npm run verify:rest` consulta las once transacciones del ejemplo publicado por RPC y verifica el orden, las cuentas, los hashes, el contrato y las huellas. La disponibilidad del historial depende de Testnet.

### Cómo se comunica con Stellar

El servidor pide un XDR sin firma a [Trustless Work Testnet](https://dev.api.trustlesswork.com/docs-json) mediante `/deployer/multi-release` y las operaciones `fund-escrow`, `change-milestone-status`, `approve-milestone` y `release-milestone-funds` bajo `/escrow/multi-release/`. [El adaptador REST](lib/relay.js) comprueba la operación, cuenta, destino, comisión máxima de red y argumentos antes de firmar. El servidor de demostración envía el XDR firmado a `/helper/send-transaction`. Contrasta la confirmación usando el hash local y lee el contrato por RPC. No reenvía automáticamente si la respuesta es incierta. Verifica el hash en Stellar antes de repetir cualquier acción. Los archivos originales no se envían a Trustless Work.

El ensayo usa el contrato V1 desplegado por la fábrica REST y comprueba su WASM. Se preserva el adaptador XLM de la primera demo. Ningún secreto se debe publicar en el repositorio ni en el video.

## Primera demo · Historial de XLM

[Video de la integración en Testnet · 1 min 19 s](https://raw.githubusercontent.com/xxAlizzamxx/RenovaRitmo/main/demo/Trustless-Work.mp4) · [Informe verificable](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/trustless.html) · [Contrato en Stellar](https://stellar.expert/explorer/testnet/contract/CDGJOKSRQIKUGCJOMC7N7KUAZEVV3VLSH46T4EZ4TE2OZEIN5SZUKDDK)

![Campaña Tambores para el cambio en Renova Ritmo](demo/trustless.png)

## Qué ocurrió en Testnet

Se creó un [escrow Trustless Work Multi-Release V1](https://stellar.expert/explorer/testnet/tx/41c12c6955ebb188575f17b5e8a5462525ded6fb4e9ffa533a9d750651d17cec) para tres hitos. [La fundación aportó 40 XLM](https://stellar.expert/explorer/testnet/tx/db7d808dd55c0927047921811d8de81d69a4b2679d15706b1690bf4cb524dccb) y [un donante aportó 50 XLM](https://stellar.expert/explorer/testnet/tx/42c294cb857d291e87adccf57c4bcfc33191eec985c089668bad705e7abebcb4). Se pagó primero el segundo hito para demostrar la independencia de las entregas.

| Hito en orden de ejecución | Evidencia | Aprobación | Bruto | Comisión | Neto | En custodia tras el pago |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 2 · Sonido | [Acta](demo/sonido.txt) | [Firma](https://stellar.expert/explorer/testnet/tx/cb2ce47f5725177c907f4461f10876497c3e157ff40430aed291087b98958072) | [25](https://horizon-testnet.stellar.org/transactions/7dcb06bbef63364d650d26917ad7ccb507100f76bfef836f4b7ba95e00b4eb0b/operations) | 0,075 | 24,925 | 65 |
| 1 · Tambores | [Acta](demo/acta-entrega.txt) | [Firma](https://stellar.expert/explorer/testnet/tx/e2c5ec75566b23ef2c391c4cb5e9631992af8cd1004bd5a80c317f475eadd19e) | [50](https://horizon-testnet.stellar.org/transactions/28d0fb7ce24e2e86e2bb68398faad9a193765b8bf186f05815dc62af44759c1a/operations) | 0,150 | 49,850 | 15 |

Cifras en XLM de prueba. Quedan 15 XLM para la jornada de reciclaje, presupuestada en 25. La interfaz usa una escala ilustrativa de 10.000 COP por XLM. No se convierte moneda ni se envía dinero real.

## Verificación sin instalar

1. Descarga [el informe HTML](demo/trustless.html) y ábrelo en un navegador. Pulsa **Verificar movimientos en Stellar** con acceso a internet. El informe compara las operaciones incluidas con Horizon, sus métodos, índices de hito, huellas, aprobaciones y transferencias de neto y comisión.
2. Descarga los archivos [de tambores](https://raw.githubusercontent.com/xxAlizzamxx/RenovaRitmo/main/demo/acta-entrega.txt) y [de sonido](https://raw.githubusercontent.com/xxAlizzamxx/RenovaRitmo/main/demo/sonido.txt) sin editarlos. En cada sección selecciona el archivo correspondiente para contrastar su SHA-256 en tu dispositivo.
3. El informe refleja el momento de descarga. Para revisar el estado actual usa la aplicación o ejecuta `npm run verify` después de instalar las dependencias.

## Ejecutar una campaña nueva

Usa Node.js 24, npm y conexión a internet.

```sh
git clone https://github.com/xxAlizzamxx/RenovaRitmo.git
cd RenovaRitmo
npm ci
npm run demo
```

Abre [la aplicación local](http://127.0.0.1:4180). El primer inicio crea cuentas desechables, las financia con Friendbot, despliega un nuevo escrow y registra dos aportes por un total de 65 XLM. Para reiniciar con los datos existentes usa `npm start`. Ejecuta una sola instancia por carpeta.

### Recorrido por perfiles

Abre **Inicio → Elegir perfil**. Desde cualquier vista, el logotipo vuelve al inicio y **Cambiar perfil** lleva a las tres entradas. **Cómo funciona** abre la guía correspondiente. Los perfiles organizan la navegación de la demo y comparten el mismo servidor local. No sustituyen autenticación ni permisos de producción.

- **Tengo una organización**. Selecciona Crear perfil y guarda el plan de campaña. Completa la Escuela, carga los tres documentos de ensayo y solicita el Sello Renova. Cambia al perfil de la fundación para revisar el sello y vuelve a Mi proyecto para publicar.
- **Quiero donar**. En Proyectos elige una campaña publicada. Selecciona Hacer un aporte y completa la verificación de prueba. En Movimientos puedes imprimir el comprobante.
- **Soy de la fundación**. Usa Mis proyectos para seleccionar un colectivo, habilitarlo o revisar solicitudes de aporte y soportes.
- **Gestión de entregas**. Desde Tengo una organización elige el proyecto con el botón de capas. En Gestionar campaña y evidencias abre un hito con saldo suficiente y sube un soporte ficticio. El archivo y el resumen quedan en este equipo y el contrato registra la huella.

### Revisión y desembolso

- **Fundación.** Descarga el soporte y comprueba que justifica la compra. Puedes pedir una corrección antes de aprobar. La petición se registra en Renova y el colectivo puede remitir otra huella a Stellar.
- **Tesorería.** La aprobación es irreversible y conserva el dinero en el contrato. Una cuenta distinta firma la liberación. La interfaz muestra bruto, neto y comisión antes de pagar.

## Cómo se integra Trustless Work

Para estas campañas históricas en XLM, [el adaptador](lib/trustless.js) usa el SDK de Stellar y llama directamente por Soroban RPC al [contrato oficial V1 para Testnet](https://github.com/Trustless-Work/trustlesswork-smart-contract-stellar/tree/2e30adc7fd29045c0c73631c13dedabb106685e5). Se compiló sin modificar su código y se desplegó una instancia propia como fábrica. Las direcciones y el hash del WASM se guardan en [el manifiesto](contract/trustless-testnet.json). El adaptador comprueba el hash antes de usar la interfaz de cada contrato. No requiere una clave de la API REST ni depende del indexador de Trustless Work. La aparición de estas instancias en el panel alojado de Trustless Work no está verificada.

La fábrica ejecuta `tw_new_multi_release_escrow` e `initialize_escrow` en una sola transacción. Cada aporte llama a `fund_escrow` con el estado leído de la cadena. El colectivo usa `change_milestone_status`, la fundación llama a `approve_milestone` y tesorería ejecuta `release_milestone_funds`. La aplicación compara `get_escrow` y el saldo del contrato nativo de XLM antes de las operaciones. La comisión de plataforma es cero. El contrato de Testnet descuenta 30 puntos básicos y admite una dirección de comisión de prueba, para la que se creó una cuenta separada.

```sh
npm test
npm run verify
```

Las pruebas locales simulan la red para cubrir los flujos de ambos tipos de contrato. La verificación consulta en vivo el escrow del video y compara las dos actas con sus huellas. La disponibilidad del historial y de los contratos depende de Testnet. Después de un reinicio de red, compila la revisión indicada en el manifiesto con Stellar CLI 30.1.0 y `stellar contract build`. Desde este repositorio ejecuta `node scripts/tw-factory.js RUTA_AL_ESCROW_WASM` con el archivo resultante para generar otra fábrica. Esto reemplaza el manifiesto local. Usa una carpeta limpia para una nueva demo.

## Alcance

Solo para Testnet y localhost. El servidor local firma con cuentas desechables separadas. Una persona puede alternar todos los roles en la demo. No introduzcas claves reales, datos personales ni imágenes de menores. Las claves y los soportes permanecen en `.local/`, excluido de Git. La verificación del donante se asume previa. El sello y los certificados son ilustrativos. La huella demuestra integridad, no la veracidad de una factura.

El límite de recaudación, la reserva de fondos para aprobaciones y la revisión documental son controles de la aplicación. La aprobación V1 se refiere al índice del hito. Renova comprueba la huella antes de firmar y antes de pagar. Para producción habría que separar la custodia de claves, añadir autenticación y conciliación de operaciones interrumpidas, y revisar disputas, renovaciones y controles regulatorios.

Las [campañas anteriores](demo/informe.html) conservan su [contrato original](contract/src/lib.rs) y sus saldos. La [primera demo](demo/RenovaRitmo.mp4) muestra también la ruta de formación. Se puede consultar su contrato con `npm run verify:legacy`.

Proyecto individual de [@xxAlizzamxx](https://github.com/xxAlizzamxx) para Bloque Solidario. Prototipo con asistencia de IA, ilustración generada y narración sintética en español.

## Revisión de aportes en la demo

Abre **Recorrido** para una guía animada. En **Campaña → Hacer un aporte** usa solo los perfiles ficticios indicados. Luna representa a una persona y Sol a una empresa vinculada con Luna. El servidor coteja el documento con el registro de prueba y solicita origen declarado. No uses datos personales.

El servidor local de la app revisa antes de enviar. Los umbrales son didácticos y no legales. Se marca para revisión un importe desde 200.000 COP ilustrativos, un acumulado desde 300.000, el tercer intento en 24 horas, empresas o perfiles relacionados. Se cuentan solicitudes de todas las campañas, incluso rechazadas. Una alerta no prueba lavado.

En **Fundación → Revisión de aportes**, abre un caso, elige una decisión y documenta el motivo. Se requiere la clave generada en el primer arranque en `.local/revision.txt`. Mantenla fuera del repositorio. Vuelve a Campaña para confirmar el aporte autorizado antes de 24 horas desde la solicitud. El servidor fija monto y cuenta y consume la autorización antes de enviar. Si figura «Por conciliar», verifica el contrato antes de repetir cualquier depósito.

Solo Testnet. Los perfiles, códigos y cuentas son compartidos y las solicitudes son visibles en la demo. La clave protege la decisión, sin autenticación individual. No hay proveedor KYC/KYB, consulta de listas ni verificación documental de origen. El filtro controla la API web local, no depósitos directos en Stellar ni scripts internos de datos de prueba. El contrato no almacena los datos de revisión.

## Semáforo de evidencia

En Campaña abre un hito con saldo, selecciona Subir evidencia y elige foto o documento. Para una foto incluye el código del hito escrito en un papel junto al objeto. Usa soportes ficticios, sin menores ni datos personales. El servidor bloquea archivos idénticos entre campañas mediante SHA-256, incluso tras una devolución. Un recorte o cambio de bytes puede evitar esa detección.

En Fundación → Revisión de evidencias se muestran coincidencias, alertas y motor utilizado. Verde indica coincidencias completas, amarillo controles pendientes y rojo una contradicción. El puntaje es el porcentaje de comprobaciones favorables, sin calibración estadística. La fundación revisa el original. Tesorería firma el pago por separado.

Por defecto la lectura se hace en el equipo con OCR en español, texto plano o texto extraíble de las primeras cuatro páginas PDF. Se comparan palabras del hito, total en COP y fecha de emisión desde el día de publicación en Bogotá. Un PDF escaneado puede requerir revisión manual. La lectura local no confirma el objeto ni la calidad visual.

Para activar visión, configura GEMINI_API_KEY en el entorno del servidor y opcionalmente GEMINI_MODEL (por defecto gemini-3.5-flash-lite). Reinicia con npm start. La casilla de consentimiento, desmarcada de inicio, permite enviar archivo, título y entregable a Gemini. La clave nunca se envía al navegador. Si falla la consulta se indica la revisión local. El código es estable por hito y no garantiza presencia física ni descarta montajes.

El escrow se opera directamente con Soroban RPC. En la entrega solo se registra la huella junto con el estado del hito. Las devoluciones para corrección de Trustless Work permanecen en la app. Ningún resultado del semáforo llama a aprobación o desembolso.


## Escuela Renova y expediente de prueba

Cada perfil nuevo acompaña un proyecto. En **Mi proyecto** se guardan municipio, línea de trabajo, misión y trayectoria. **Ver portafolio** permite imprimir el perfil y el presupuesto o guardarlos en PDF sin documentos adjuntos.

1. Prepara el plan con tu meta y entregables. Puedes usar el ejemplo de tambores. Guarda el plan para que las tres prácticas usen tu presupuesto.
2. Escribe una invitación, elige la evidencia de un hito y calcula el saldo después del primer pago bruto. Cambiar el plan guardado reinicia las prácticas. La decisión sobre su calidad corresponde a la fundación.
3. Prueba cada casilla con los PDF de ensayo de [RUT](demo/Ensayo-rut.pdf), [Cámara de Comercio](demo/Ensayo-camara.pdf) y [aval comunitario](demo/Ensayo-aval.pdf). Se admiten PDF, PNG o JPG de hasta 2 MB. En la demo se piden los tres para solicitar el sello.
4. Solicita el sello. El perfil queda bloqueado durante la revisión. Cambia al perfil Fundación, elige el colectivo en Mis proyectos y usa la clave local de revisión en .local/revision.txt para descargar los archivos, pedir correcciones o conceder el sello.
5. Tras la aprobación, vuelve al colectivo y confirma la publicación del plan revisado en Testnet.

Los archivos quedan en .local/acreditaciones, fuera de Git, Stellar y el análisis de evidencias. La app comprueba el formato básico y la integridad del archivo. La autenticidad requiere revisión humana. La demo local mantiene perfiles compartidos y archivos sin cifrado en disco. Usa exclusivamente datos ficticios.

## Coach Renova y visión opcional

La demo funciona sin clave. En **Mi proyecto → Escuela Renova**, guarda las tres prácticas y pulsa **Revisar mis prácticas**. El Coach devuelve tres puntajes, recomendaciones y una pregunta. La fundación ve la evaluación al recibir la solicitud. Cambiar una respuesta invalida la evaluación anterior.

- **Reglas locales**. Cada módulo tiene tres comprobaciones de texto o cálculo con el mismo peso. La invitación se contrasta con el plan, la prueba con el hito seleccionado y el registro con el primer pago. Se señalan importes incompatibles y entregas repetidas. Una discrepancia entre la cifra anunciada y la meta limita marketing a 67 puntos. Estas reglas pueden interpretar mal un recaudo parcial.
- **Gemini opcional**. Copia .env.example a .env si todavía no existe. Define GEMINI_API_KEY en el archivo local del servidor y reinicia con npm start. Cambia GEMINI_MODEL si tu cuenta requiere otro modelo compatible con texto, PDF, imagen y JSON estructurado. No subas credenciales a GitHub.
- **Consentimiento por operación**. Para el Coach se envían el plan y las tres prácticas. Para el semáforo se envían la imagen o PDF, el tipo de soporte y la descripción del hito. El código esperado, el monto y la fecha se comparan en el servidor. Los documentos de acreditación quedan excluidos. Cada envío autorizado puede consumir cuota. Usa solo material ficticio sin datos personales.
- **Si el servicio falla**, la aplicación indica que usó análisis local. Las pruebas automáticas simulan las respuestas externas sin usar cuota. El umbral orientativo de 70 por módulo no es un requisito para solicitar el sello. Ninguna evaluación otorga sellos, autentica documentos ni ejecuta pagos.

## Banco de proyectos y Mi impacto

Desde **Quiero donar** explora las campañas publicadas. Puedes combinar búsqueda por municipio, proyecto o colectivo con una línea de trabajo y el estado de recaudo. Las campañas históricas del ejemplo de reciclaje sin línea guardada se agrupan en Economía circular. Se destaca una iniciativa abierta con aportes y solicitudes cuando está disponible.

Para añadir las tres campañas ficticias de conservación, turismo sostenible y desarrollo territorial en otra instalación, ejecuta primero las instrucciones de preparación del proyecto. Con el servidor detenido, ejecuta `node scripts/catalog.js` desde la raíz del repositorio y luego `npm start`. El script prepara perfiles de demostración con sello simulado y crea tres contratos independientes en Stellar Testnet. No deposita fondos y reutiliza los contratos ya creados en el mismo directorio.

1. En cada proyecto, **Ficha de impacto** separa objetivos, entregables y pagos. La barra de fondos muestra cuánto se liberó, cuánto queda protegido y cuánto falta recaudar. La comisión se detalla aparte.
2. **Hacer un aporte** permite elegir el monto, verificar el perfil ficticio y confirmar. Si hay una alerta, el depósito espera la revisión de Fundación y la confirmación del donante.
3. En **Mi impacto** elige Luna o Sol. Solo se suman solicitudes enviadas que coinciden con el monto y la transacción de un depósito registrado. Una solicitud en revisión no aumenta el total. Usa Actualizar para consultar los cambios del servidor local.
4. Abre el comprobante desde Mi impacto o Movimientos para verificar la transacción y guardar un PDF. El comprobante de Testnet no tiene validez tributaria.

El selector de perfiles de prueba es compartido y se recuerda en este navegador. No autentica a una persona. Los aportes históricos sin perfil asociado se muestran en Movimientos y no se asignan a un donante concreto. Los hitos pagados reflejan el progreso del colectivo, sin atribuir una entrega concreta al dinero de una sola persona.

## Bloque 6 · Ensayo completo de Stellar Testnet

El [informe descargable](demo/ensayo-completo.html) permite comprobar en el navegador las transferencias de una campaña de prueba cerrada. Los [soportes ficticios y hashes](demo/ensayo-completo.json) corresponden a este [escrow Multi-Release V1](https://stellar.expert/explorer/testnet/contract/CBBSPPCM7NPMGSTBTNMWF4IX4DURP5F4PVS6UBX36YJ5IHVL5RVDH4MY). Renova invoca el contrato de Trustless Work por Stellar RPC con el SDK. Las cuentas de prueba de organización, Fundación y Tesorería son distintas y el servidor local gestiona sus firmas.

| Orden de pago | Bruto XLM | Neto XLM | Comisión XLM | Custodia restante XLM |
| --- | ---: | ---: | ---: | ---: |
| 2 · Sonido | 25 | 24,925 | 0,075 | 75 |
| 1 · Tambores | 50 | 49,850 | 0,150 | 25 |
| 3 · Jornada | 25 | 24,925 | 0,075 | 0 |

- `npm run verify:flow` consulta por RPC las 11 operaciones del ensayo publicado. Comprueba el contrato, las cuentas de origen, la secuencia, las huellas de los soportes y el estado final. El historial de Testnet puede expirar.
- `npm run testnet` crea otra instancia local en el puerto 4286 con cuentas nuevas y XLM de Friendbot. Ejecuta la API HTTP de Renova desde el registro y el sello hasta el último pago. Comprueba los cambios en los saldos del receptor y la cuenta de comisiones. No requiere Gemini. El informe y las claves de prueba quedan en la carpeta ignorada `.local/ensayo-XXXXXX`. Mantén las claves privadas fuera de Git.
- Si la prueba se interrumpe después de confirmar el depósito, comprueba primero las transacciones en Stellar. Con el identificador de la carpeta impreso al inicio, `npm run testnet -- ensayo-XXXXXX` contrasta el estado local con la red antes de continuar. Si difieren, detiene el proceso para evitar repetir pagos.
- El ensayo comprueba que la aplicación rechace aportes sin autorización, solicitudes reutilizadas, soportes repetidos, pagos sin aprobación y pagos duplicados. Los perfiles y documentos son sintéticos. Las pruebas no acreditan identidad real ni ejecución física del proyecto.



## Ensayo del Coach y el semáforo con Gemini

Guarda GEMINI_API_KEY en el archivo .env local y reinicia la instancia que deba cargarlo. Nunca publiques ese archivo. TRUSTLESS_WORK_API_KEY permite utilizar la API REST de Testnet en las nuevas campañas.

1. Ejecuta `npm run verify:gemini` para hacer tres consultas con datos ficticios. Consume cuota. Evalúa las prácticas y contrasta la factura de sonido con dos presupuestos. Exige que Gemini responda y que la discrepancia de monto active una alerta roja.
2. Ejecuta `npm run demo:gemini` y abre [la vista de prueba](http://127.0.0.1:4181/#route). La primera carga prepara un borrador con el resultado del Coach. La tarjeta superior muestra el último ensayo guardado, incluso si vuelves a evaluar el borrador.
3. Usa el botón del Coach y marca el consentimiento únicamente si deseas otra consulta. El semáforo de la prueba no envía transacciones. Las campañas normales requieren autorización para enviar archivos a Gemini.

Los resultados son recomendaciones. Los controles de presupuesto y huellas se ejecutan localmente. Los puntajes pueden variar y una alerta roja prevalece aunque otros controles coincidan.

# Renova Ritmo

**Llegó el parlante. Los tambores todavía no. ¿Qué se paga hoy?**

En el reto Renova de Bloque Solidario, Reciclando Sonrisas plantea el caso de un grupo de niños del Atlántico que baila mientras recoge residuos. Hace falta un millón de pesos para su iniciativa. La Fundación necesita saber si el colectivo está preparado para gestionar el dinero y demostrar a quien dona qué se entregó.

En Renova Ritmo, el colectivo aprende a presupuestar con su propio proyecto. La Fundación lo habilita con el Sello Renova. El contrato de **Trustless Work Multi-Release en Stellar Testnet** permite pagar primero el sonido y mantener el resto en custodia. El donante puede contrastar la evidencia y el pago.

## Cómo probar Renova Ritmo (3 opciones)

| Opción | Qué incluye | Enlace |
| --- | --- | --- |
| **App completa en vivo (Render)** | Permite **hacer todo el proceso desde cero** con servidor real, PostgreSQL cifrado, IA de Gemini, Sello Renova en Testnet y pagos de prueba reales en Stellar. | [Abrir app en Render](https://renova-ritmo.onrender.com) |
| **Verificación pública en vivo** | Consulta directa contra **Stellar Testnet**, sin invitación ni billetera. | [Auditoría del caso del video](https://renova-ritmo.onrender.com/auditoria.html) · [Sello Renova de ejemplo](https://renova-ritmo.onrender.com/sello.html) |
| **Demo estática (GitHub Pages)** | Versión de **solo lectura con el caso ya cargado**, ideal para recorrer los 15 pasos sin crear datos ni iniciar sesión. | [Abrir demo estática](https://xxalizzamxx.github.io/RenovaRitmo/) · [Recorrer los 15 pasos](https://xxalizzamxx.github.io/RenovaRitmo/recorrido.html) |

- **Invitación temporal para la app completa (Render):** `9_ERmn_tHJyktILApJZtjXhZDn6lMB3iLDw1TNhW-LA`
- **Importante:** usa únicamente datos y archivos ficticios. El código de invitación admite **1 sesión activa a la vez** (si otra persona entra con el mismo código, se cierra la sesión anterior). Las páginas de auditoría y verificación del sello sí pueden abrirlas varios jurados en paralelo sin código.
- *Este código es temporal para la evaluación del hackathon y se rotará al finalizar la premiación.*


> **Nota para el jurado:** usa únicamente datos y archivos ficticios. El código de invitación permite **1 sesión activa a la vez**; si otra persona entra con el mismo código, se cerrará la sesión anterior. Este acceso es temporal para la evaluación del hackathon y se rotará al finalizar la premiación.


> **Prototipo de [@xxAlizzamxx](https://github.com/xxAlizzamxx) para Reciclando Sonrisas.** Las operaciones del pitch se ejecutaron en Stellar Testnet. La organización, los documentos, los certificados y los resultados son ejemplos ficticios. El millón de pesos representa 100 USDC de prueba a una escala ilustrativa. No se recauda dinero real.

## Cómo funciona Renova Ritmo

| Quién | Qué hace | Qué cambia |
| --- | --- | --- |
| Organización | Registra su perfil, RUT, Cámara de Comercio y aval. Formula la meta, el presupuesto y los entregables. | Cada hito tiene un importe y una prueba esperada. |
| Escuela Renova | Aplica un diagnóstico, tres prácticas sobre el proyecto y una evaluación final. Con consentimiento, el Coach de Gemini propone mejoras. | La organización solicita el Sello Renova. |
| Fundación | Revisa la formación y los documentos. Puede devolver la solicitud o aprobarla. | La nueva versión registra el [aval en Stellar](#sello-renova-verificable-en-stellar-testnet). Si se retira antes de publicar o cambia el plan, la app bloquea la publicación. |
| Organización | Publica el proyecto avalado. | La app comprueba el sello y crea un escrow de Trustless Work con pagos independientes en Testnet. |
| Donante | Elige una campaña, verifica sus datos de prueba y confirma el aporte. | Una alerta detiene el aporte para revisión humana. El dinero confirmado queda bajo custodia del contrato. |
| Organización | Presenta una foto con el código del hito o una factura. | Se comprueban duplicados por SHA-256. El semáforo muestra inconsistencias y, con permiso, usa Gemini. Los archivos permanecen fuera de Stellar. |
| Fundación y Tesorería | La Fundación aprueba la evidencia y Tesorería firma el desembolso. | La aprobación por sí sola no mueve fondos. Si el sonido llega primero se liberan 25 de 100 USDC y quedan 75 para los demás hitos. |
| Donante | En **Mi impacto** consulta comprobantes y resultados validados. Puede pedir un certificado de prueba. | La [auditoría pública](#auditoría-pública-del-video) permite comparar el historial con Stellar sin instalar una billetera. |

La Fundación decide si el soporte acredita una entrega. Stellar permite comprobar la huella y los movimientos. En la demo se cambia de rol y el servidor administra las cuentas de prueba. El sello verificable se incorporó después del video y tiene su propio ensayo.

## Guía para el jurado

| En el video | Qué probar | Qué comprobar |
| --- | --- | --- |
| 0:00–0:41 | Organización · perfil y acreditación | EcoRitmo registra su actividad y adjunta RUT, Cámara de Comercio y aval comunitario. |
| 0:42–1:17 | Plan · Tambores para el cambio | El borrador relaciona metas de impacto, presupuesto bruto, comisión, entregables y tres hitos. |
| 1:18–1:42 | Escuela Renova | El diagnóstico prioriza prácticas de contabilidad, formulación y marketing digital. El ejemplo pasa de 3 a 6 aciertos sobre 6. Gemini recomienda cómo mejorar las respuestas. |
| 1:43–2:02 | Fundación · Sello Renova | La Fundación revisa el expediente. El sello habilita la publicación. Al publicar se crea el contrato. |
| 2:03–2:38 | Donante · aporte de Luna | Dos alertas detienen el envío. Tras la revisión de Fundación, Luna confirma y recibe el comprobante. |
| 2:39–3:05 | Organización · evidencia del hito 2 | Gemini revisa una factura ficticia con autorización. El código escrito a mano se solicita para fotos. El semáforo orienta la revisión humana. |
| 3:06–3:46 | Fundación y Tesorería | La aprobación conserva los 100 USDC en custodia. Una firma diferente libera 25 USDC. |
| 3:47–4:12 | Stellar Expert · verificación | El explorador muestra el pago del parlante. La aplicación consulta el contrato y compara los tres desembolsos. |
| 4:13–4:48 | Mi impacto y herramientas del colectivo | Luna comprueba la integridad del soporte y solicita un certificado. La Fundación valida los resultados de ejemplo. EcoRitmo conserva su portafolio, banco de proyectos y tablero financiero. |

La interfaz permite cambiar de perfil desde la cabecera y abrir la guía con el signo de interrogación. En móvil, **Sección del panel** reúne las ocho vistas de Fundación.

## Verificar las 11 operaciones del pitch

Abre la [creación del contrato](https://stellar.expert/explorer/testnet/tx/11e5c8175fa6e9a2a4c435a6839a71d6f8e18b3e27ea9030471e16a6aafea26d) y el [depósito de 100 USDC](https://stellar.expert/explorer/testnet/tx/cea5d397bfb26f60f5a83c97dbae56cb4d461cc3765fdc5da406d5db9ea0aab6). Después, sigue cada fila de izquierda a derecha. Las tres acciones de cada hito corresponden a transacciones distintas.

| Orden de pago | Soporte | Decisión | Salida bruta | Queda en custodia |
| --- | --- | --- | ---: | ---: |
| 1 · Hito 2, sonido | [Evidencia](https://stellar.expert/explorer/testnet/tx/b154fe1327a2cc730b8a649789e1fa27b13db9f57e74c27b330d675836aa7b35) | [Aprobación](https://stellar.expert/explorer/testnet/tx/06646776694dfb9781a1590056cdf9e7958593ecbfcd25c8f6ed56f538f7f92d) | [25 USDC](https://stellar.expert/explorer/testnet/tx/15190dcae162a536754ba40a50648c7c416d40244f0fa062275c8fa4da75618a) | 75 USDC |
| 2 · Hito 1, tambores | [Evidencia](https://stellar.expert/explorer/testnet/tx/2e9e6b2415f2d6ed8ff160ead26c3ad2fb2251a2a0bd14e3aee2c24488fbdfdf) | [Aprobación](https://stellar.expert/explorer/testnet/tx/f2ca08a32097a4506d2c983898ba5107b3a65bf5c11ba400e022aeb9aeb6d69a) | [50 USDC](https://stellar.expert/explorer/testnet/tx/a2e89f1d3f47f58e7be7d60047538b5d089dc13762a5a0912a901d2045dcc295) | 25 USDC |
| 3 · Hito 3, jornada | [Evidencia](https://stellar.expert/explorer/testnet/tx/241418eef77e4ee15376ed93a879df4ed3504537f5e3cac18551aee039d9bd40) | [Aprobación](https://stellar.expert/explorer/testnet/tx/80e682707c9636247d435705338cbc209596659f66d6cd80d0162dcf7af111d0) | [25 USDC](https://stellar.expert/explorer/testnet/tx/e44b7c0f9d45dffb65c5f662f3d3f853ddfff18a747803ce13ec3a072e6006d9) | 0 USDC |

El colectivo recibió **99,7 USDC** y la comisión del contrato sumó **0,3 USDC**. Las tarifas de red en XLM se contabilizan aparte. El historial de Testnet puede caducar.

En **Mi impacto → Consultar evidencias y pagos → Equipo de sonido**, abre **Consultar evidencia → Comprobar archivo**. Renova compara el SHA-256 del archivo con la huella registrada. **Ver pago** abre la operación en el explorador. La Fundación sigue siendo responsable de verificar la entrega física.

**Dos ensayos distintos.** Los enlaces de la tabla corresponden al video final. GitHub Pages, el recorrido local y el [informe descargable](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/ensayo-rest.html) reproducen [otro ensayo en Testnet](#resultado-comprobable-en-testnet) con el mismo presupuesto y orden de pagos. Por eso cambian las direcciones y los identificadores. La demo pública es de consulta. Para escribir datos usa la aplicación local o el [servidor por invitación](INVITACIONES.md).

## Ensayar los tres perfiles en una sola sesión

Con Node 22 o superior y las dependencias instaladas, ejecuta **npm run demo:recorrido** y abre [la portada local](http://127.0.0.1:4212/). Usa el nombre del perfil en la cabecera para cambiar de vista y el signo de interrogación para ver la guía.

1. En [Organización](http://127.0.0.1:4212/#route/inicio), abre Escuela para practicar el diagnóstico. El selector de proyectos permite consultar también el portafolio y las finanzas de la campaña ejecutada.
2. En [Fundación](http://127.0.0.1:4212/#foundation), entra en **Por atender**. Encontrarás una solicitud de sello con mediciones de aprendizaje y una de certificado. El PIN de este ensayo es **DEMO-12**.
3. En [Donante](http://127.0.0.1:4212/#explore), abre Tambores para el cambio. Revisa las entregas y entra en [Mi impacto](http://127.0.0.1:4212/#impact) como Luna para ver los resultados validados.

Cada arranque crea datos temporales independientes. Los expedientes de formación son ejemplos distintos de la campaña ya financiada. Los pagos corresponden al historial guardado de Stellar Testnet. El ensayo arranca sin claves de Gemini ni de Trustless Work y no genera pagos nuevos al recorrer estas vistas.

## Cómo explorar el proyecto

| Si quieres… | Empieza aquí |
| --- | --- |
| Comprobar el resultado sin instalar nada | Descarga el informe HTML, ábrelo en tu navegador y pulsa **Verificar movimientos en Stellar**. La consulta necesita internet. |
| Ver la demostración paso a paso sin usar claves | Sigue el [inicio rápido](#inicio-rápido) y abre la reproducción REST. |
| Crear tu propia campaña | Sigue la [ruta completa](#ruta-completa) con los PDF de ejemplo. |
| Revisar la implementación | Consulta el [mapa de rutas](#mapa-de-rutas), la [integración con Stellar](#integración-con-stellar) y las [pruebas](#pruebas-y-comandos). |

## Prueba completa por invitación

[Preparación del servidor y recorrido del jurado](INVITACIONES.md). Permite crear proyectos propios y usar Gemini y Stellar Testnet en espacios separados. Requiere un servidor independiente de GitHub Pages.

## Demo web para el jurado

La versión pública permite explorar un ensayo cerrado sin instalar la aplicación, abrir una billetera ni crear una cuenta.

1. En **Probar el recorrido**, avanza por los 15 pasos desde la idea hasta los pagos. Las preguntas son opcionales y puedes volver a intentar cada respuesta.
2. En **Explorar perfiles**, consulta los documentos ficticios de EcoRitmo como organización, sigue el aporte desde **Mi impacto** o abre el panel de la Fundación.
3. En **Fundación → Evidencias**, abre una entrega y pulsa **Comprobar archivo**. El navegador calcula la huella SHA-256 del soporte y la compara con la del caso publicado.
4. En **Verificar pagos**, abre el informe y ejecuta su comprobación en Stellar Testnet. La consulta necesita conexión y depende de que el historial de prueba siga disponible.

El recorrido reproduce operaciones ya realizadas. El semáforo del panel usa reglas locales sobre texto ficticio. Para formular proyectos nuevos, adjuntar otros documentos, consultar Gemini o firmar pagos, usa la aplicación local.

### Generar la versión pública

Con Node.js 22 y las dependencias instaladas mediante `npm ci`, ejecuta `npm run build:pages`. Publica únicamente el contenido de `dist-pages/` en un alojamiento estático HTTPS, conservando la carpeta `proof/` y los nombres de los archivos. En GitHub Pages puedes usar una rama `gh-pages` con esos archivos en la raíz. La entrada es `index.html` y el recorrido directo es `recorrido.html`.

La compilación usa el caso de `demo/ensayo-rest.json` y contrasta las huellas con `demo/ensayo-rest.html`. Si encuentra archivos inesperados en el destino se detiene. Mantén fuera de la publicación `.env`, `.local/` y el servidor de firma.

## Inicio rápido

Usa Node.js 22 o superior y npm. El proyecto se probó con Node.js 24. Desde una terminal en una carpeta de trabajo, ejecuta lo siguiente.

```sh
git clone https://github.com/xxAlizzamxx/RenovaRitmo.git
cd RenovaRitmo
npm ci
npm start
```

1. Abre [Renova Ritmo](http://127.0.0.1:4180/). La instalación nueva empieza sin expedientes. Las campañas del equipo que hizo la demo no se copian al clonar.
2. Para ver una campaña terminada, abre directamente [la reproducción REST de 15 pasos](http://127.0.0.1:4180/jurado-rest). Avanza con las flechas o la barra inferior. Esta vista reproduce el ensayo guardado sin firmar ni enviar operaciones.
3. Para interactuar con la app, vuelve al inicio y elige un perfil. Usa el selector de perfil para continuar desde otro rol y el signo de interrogación para abrir la guía de la sección.

La reproducción y las reglas locales funcionan sin claves. Para publicar, aportar o consultar el contrato necesitas conexión a Testnet. Ejecuta una sola instancia por carpeta de datos.

### Configuración opcional

Copia [`.env.example`](.env.example) a `.env` en la raíz solo si el archivo local todavía no existe. Completa las variables necesarias y reinicia el servidor. Conserva las claves fuera de Git, el navegador y las grabaciones.

| Variable | Efecto |
| --- | --- |
| `TRUSTLESS_WORK_API_KEY` | Activa la API REST de Trustless Work para publicar campañas con USDC de Testnet. |
| `TRUSTLESS_WORK_REST=off` | Publica campañas nuevas por Stellar RPC con XLM, incluso si hay clave REST. Sin clave también se usa XLM. |
| `GEMINI_API_KEY` | Habilita el consentimiento para el Coach y el análisis visual de evidencias. Las consultas externas pueden consumir cuota. |
| `GEMINI_MODEL` | Permite cambiar el modelo. Por defecto se usa `gemini-3.5-flash-lite`. |
| `PORT` | Cambia el puerto de la app principal. El valor predeterminado es `4180`. |

El activo se fija al crear la campaña. Cambiar la configuración mantiene intactos los contratos existentes. Para seguir operando una campaña en USDC, deja REST habilitado con una clave válida.

## Ruta completa

```mermaid
flowchart TD
    A[Organización crea perfil y plan] --> B[Escuela Renova y documentos]
    B --> C{Fundación revisa}
    C -->|Pide cambios| B
    C -->|Otorga el sello| D[Publicación y creación del escrow]
    D --> E[Donante solicita un aporte]
    E --> F{Control de riesgo}
    F -->|Sin alertas| G[Donante confirma el envío]
    F -->|Con alertas| H{Fundación decide}
    H -->|Autoriza| G
    H -->|Rechaza| I[Solicitud cerrada sin depósito]
    G --> J[Fondos en custodia]
    J --> K[Organización presenta evidencia de un hito]
    K --> L{Fundación comprueba el soporte}
    L -->|Solicita corrección| K
    L -->|Aprueba| M[Tesorería firma el pago del hito]
    M --> N[Donante consulta Mi impacto]
    M -->|Hay otras entregas| K
```

### 1. La organización formula el proyecto

En **Tengo una organización → Crear perfil**, registra nombre, municipio, línea de trabajo, misión y trayectoria. En **Crear plan**, selecciona **Cargar ejemplo de tambores** o escribe la historia de tu propia campaña. Define la meta, el importe de cada hito y qué prueba será suficiente para comprobar la entrega.

La app admite entre uno y ocho hitos. La meta y los importes se expresan en pesos enteros de prueba. La suma debe coincidir con la meta. En **Tambores para el cambio** el presupuesto queda así.

| Hito | Presupuesto ilustrativo | Entrega que debe comprobar la Fundación |
| --- | ---: | --- |
| 1. Compra de tambores | $500.000 | Factura y entrega de dos instrumentos. |
| 2. Equipo de sonido | $250.000 | Comprobante de compra y prueba de funcionamiento del parlante. |
| 3. Jornada de reciclaje | $250.000 | Informe de logística, transporte y kilos recuperados. |
| **Meta** | **$1.000.000** | **Tres revisiones independientes.** |

### 2. Escuela Renova y Sello Renova

La organización aprende con su propio plan. Si cambia el presupuesto o los entregables, la app reinicia las prácticas para que la evaluación corresponda a la nueva versión.

| Módulo | Qué hacer | Ejemplo |
| --- | --- | --- |
| Marketing | Elegir un público y redactar una invitación. | Convocar a las familias del barrio para financiar las jornadas musicales. |
| Formulación | Elegir un hito y proponer una evidencia observable. | Factura y prueba del parlante funcionando. |
| Contabilidad | Calcular el saldo tras pagar el primer hito del plan y explicar el registro. | $1.000.000 menos $500.000 deja $500.000. Guardar fecha, valor y factura. |

**Revisar mis prácticas** muestra puntajes, recomendaciones y una pregunta del Coach. Con autorización, Gemini evalúa contenido. Renova comprueba las cifras localmente. El ejercicio contable usa el primer hito de la lista, aunque la ejecución real puede comenzar por otro.

Carga los documentos de ensayo [RUT](demo/Ensayo-rut.pdf), [Cámara de Comercio](demo/Ensayo-camara.pdf) y [aval comunitario](demo/Ensayo-aval.pdf). Solicita el sello y cambia a **Soy de la fundación → Organizaciones**. Revisa el expediente y las prácticas. Puedes pedir correcciones u otorgar el sello. El PIN local de revisión se genera en `.local/revision.txt` dentro de la instancia correspondiente.

Vuelve a la organización y pulsa **Revisar y publicar en Testnet**. Aquí se crea el contrato y la campaña aparece en el banco público. El sello representa la decisión del revisor en la demo. La carga de archivos por sí sola no acredita su autenticidad.

### 3. El donante elige una causa y confirma el aporte

En **Quiero donar**, busca por nombre o municipio, filtra por categoría y estado, y consulta la ficha de impacto. Abre una campaña en recaudo y pulsa **Hacer un aporte → Continuar a verificación**. Para repetir el ejemplo usa **Completar** y el perfil de Luna.

| Perfil de prueba | Documento simulado | Origen admitido | Beneficiario final |
| --- | --- | --- | --- |
| Luna · Persona | `DEMO-101` | Salario o Ahorros | Luna |
| Sol · Empresa | `DEMO-202` | Ventas o Excedentes | Escribe Luna |

El servidor valida el registro ficticio y la declaración de origen. Señala importes desde $200.000, acumulados desde $300.000, el tercer intento en 24 horas, perfiles relacionados y solicitudes empresariales. Cuenta las solicitudes de todas las campañas de la instancia, incluidas las rechazadas. Son reglas didácticas de riesgo.

- **Pendiente**. El envío queda detenido. En **Fundación → Donaciones**, el revisor puede autorizar o rechazar con un motivo y su PIN local.
- **Autorizado**. El donante vuelve a la campaña y confirma el monto antes de que se cumplan 24 horas desde la solicitud. Autorizar no mueve fondos.
- **Enviado**. El depósito tiene un identificador de transacción. **Mi impacto** permite consultar el comprobante y seguir la ejecución.
- **Por conciliar**. El envío quedó sin resolución local. Comprueba la cuenta, el contrato y la transacción antes de repetirlo.

Al alcanzar la meta aparecen el confeti y el progreso completo. Un hito se habilita para evidencia cuando hay fondos suficientes para cubrirlo. Recaudar el total y pagar las entregas son momentos distintos.

### 4. La organización demuestra la entrega

Abre **Gestionar campaña y evidencias → Ver hitos y evidencias → Subir evidencia**. Elige un hito financiado. Introduce un resumen público sin datos personales y adjunta un archivo de hasta 2 MB.

**Foto del objeto con código**

1. Copia a mano el código que muestra ese hito, por ejemplo `RENOVA-T2-A06E7376D7`. Cada proyecto genera sus propios códigos, estables durante los reintentos.
2. Coloca el papel junto al objeto y captura ambos en una foto clara. Evita personas identificables. Selecciona **Foto del objeto con código** y adjunta un JPG o PNG.
3. Si autorizas Gemini, el modelo revisa el objeto y el papel y transcribe el código. Renova compara la lectura con el valor esperado. Sin visión, el reconocimiento local de texto no puede confirmar el objeto ni la escritura manual.

**Factura o documento**

Adjunta una [factura ficticia de ejemplo](demo/factura-sonido.pdf). La app compara concepto, importe y fecha con el hito y la campaña. Gemini también puede señalar problemas de legibilidad. La fecha de esa factura es fija y puede ser anterior a una campaña nueva. Los TXT se procesan localmente.

| Semáforo | Interpretación | Siguiente paso |
| --- | --- | --- |
| 🟢 Coherente | Los controles evaluados coinciden. | Revisar el original antes de decidir. |
| 🟡 Revisar | Falta confirmar algo, como un código ilegible. | Pedir aclaraciones si hace falta. |
| 🔴 Inconsistente | Hay una incompatibilidad, como un importe diferente. | Investigar la diferencia o solicitar corrección. |

El puntaje expresa la proporción de controles cumplidos. Una contradicción puede dar rojo incluso con 75/100. La IA recomienda y el revisor decide. Si la consulta falla o no se autoriza, se usan reglas locales, lectura PDF u OCR según el archivo.

Antes del análisis, el servidor calcula SHA-256 y rechaza archivos idénticos ya presentados en otra entrega de la misma instancia. Cambiar los bytes puede cambiar la huella. El código y la huella ayudan a revisar la prueba, pero no certifican la compra ni la fecha de captura.

### 5. Fundación aprueba y Tesorería paga

El panel **Por atender** reúne solicitudes de sello, donaciones, evidencias y firmas pendientes. El resumen separa aportes en revisión, depósitos confirmados, custodia y pagos brutos.

1. En **Evidencias**, abre el soporte, consulta el semáforo y pulsa **Comprobar archivo**. Si hace falta, solicita una corrección antes de aprobar. Renova registra la devolución localmente y permite sustituir el soporte.
2. En **Aprobar evidencia**, la cuenta de Fundación aprueba el índice del hito. El dinero sigue en el contrato. Renova reserva ese importe para evitar comprometer el mismo saldo dos veces.
3. En **Pagos**, Tesorería revisa el bruto, la comisión y el neto. El servidor comprueba otra vez la huella y el estado. Una cuenta distinta firma la liberación. El hito pagado queda cerrado.
4. En **Mi impacto**, el donante selecciona su perfil, consulta el comprobante y abre los pagos. Desde la campaña, **Verificar en Stellar** compara el registro local con la red. **Descargar informe verificable** guarda una copia HTML con enlaces y comparación de archivos.

## Escuela Renova y medición del aprendizaje

Ejecuta `npm run demo:escuela`. Cada ejecución crea una copia temporal aislada. Abre la [práctica libre](http://127.0.0.1:4211/#route/inicio) o el [ejemplo de revisión de Fundación](http://127.0.0.1:4211/#foundation/orgs/aprendizaje). El ejemplo usa documentos ficticios, respuestas simuladas y reglas locales. Su clave de revisión es `DEMO-11`. Iniciar la demo no consulta Gemini.

1. Antes de guardar la primera práctica, pulsa **Descubrir mi ruta**. Describe la autonomía del equipo y responde dos situaciones de marketing, dos de formulación y dos de contabilidad. La experiencia orienta las recomendaciones y no suma puntos.
2. Al autorizar Gemini, el servidor comparte la línea de trabajo, autonomía, aciertos y temas por reforzar. Si existe un plan incluye su título, meta y primer hito. No incluye documentos ni claves en el mensaje. La llamada puede consumir cuota. Si no autorizas la consulta, falta la clave o no llega una respuesta válida, se usan reglas locales.
3. La ruta prioriza las áreas con menos aciertos y propone una acción para cada módulo. Puedes elegir otro orden. Si realizaste el diagnóstico antes de definir el plan, pulsa **Personalizar con Gemini** tras guardarlo para adaptar la ruta al proyecto.
4. Completa las tres prácticas y pulsa **Medir mi aprendizaje**. Se evalúan seis casos distintos con el mismo criterio. La comparación muestra aciertos por módulo, cambio total y competencias por reforzar. La evaluación del Coach sobre los ejercicios es independiente.
5. Al solicitar el sello, Fundación puede revisar ambas mediciones y el trabajo práctico. No hay aprobación automática ni una nota de corte. La evaluación es orientativa y opcional. Si ya empezaste sin diagnóstico no se inventa una línea de base. Cambiar el plan tras empezar las prácticas archiva la medición y abre un ciclo nuevo.

En el ejemplo de revisión se pasa de 3 a 6 aciertos. Es una ilustración de la herramienta y no un resultado educativo real. Las mediciones permanecen fuera de Stellar.

## Herramientas de la organización

Desde **Organización → Mi proyecto** abre el portafolio, el banco o las finanzas. Para ensayar con datos ficticios ejecuta `npm run demo:organizacion` y abre [Banco de proyectos](http://127.0.0.1:4210/#bank/ecoritmo). El comando genera una copia temporal nueva con dos proyectos, sin leer las claves de la aplicación principal. Los cambios de la demo se guardan en esa copia y no aparecen al iniciar otra. Para trabajar con los expedientes habituales usa `npm start`.

### Portafolio institucional

Edita nombre, territorio, línea de trabajo, presentación, trayectoria, logros, aliados y enlace público. Puedes adjuntar un logo PNG o JPG de hasta 2 MB. El portafolio incluye campañas publicadas y resultados validados. Los nuevos proyectos reciben una copia del perfil vigente. Los expedientes anteriores conservan su identidad, documentos y sello. No se fusionan automáticamente organizaciones antiguas que tengan el mismo nombre.

### Banco y convocatorias

En **Nuevo proyecto** crea un borrador vinculado al portafolio. Guarda el plan con su meta y entregables antes de abrir la ficha. En **Patios verdes** hay un ejemplo con objetivos, población, indicadores, cronograma y presupuesto por unidades. La ficha admite avances parciales. Para marcarse completa requiere todos los campos, fechas y rubros que sumen exactamente el bruto de cada hito. El sistema no envía solicitudes a terceros.

### Tablero financiero

Consulta los totales de la organización y selecciona un proyecto para ver la ejecución por hito. En **Tambores para el cambio** el neto recibido es de $997.000 COP ilustrativos y los gastos ficticios suman $910.000. Quedan $87.000 disponibles. El saldo en custodia es independiente.

Registra un gasto indicando hito pagado, fecha, concepto, importe y referencia de soporte. Si supera el neto recibido, el tablero identifica el faltante. Puedes anularlo con un motivo y conservar el historial. Estos registros internos no modifican Stellar ni sustituyen la validación documental.

En las tres vistas puedes descargar una copia HTML autónoma o elegir **Guardar PDF** y usar la impresión del navegador. Revisa los documentos antes de compartirlos, especialmente si incluyen referencias internas de gastos.

## Impacto ambiental y social

1. En **Organización → Mi proyecto → Crear plan**, define las metas pertinentes. Puedes elegir personas beneficiadas, jornadas, kilos de residuos recuperados, árboles sembrados, metros cuadrados restaurados y personas formadas. Las campañas antiguas permiten definir las metas una sola vez después de la publicación y lo indican en la ficha.
2. En **Gestionar campaña y evidencias → Registrar resultados**, escribe el acumulado desde el inicio. Explica qué cambió y cómo se midió. Adjunta un PDF, JPG o PNG ficticio de hasta 2 MB o reutiliza un soporte de hito aprobado que documente las cifras.
3. En **Fundación → Impacto**, revisa el archivo y el informe. Devuelve con observaciones o valida con la clave de revisión. El servidor vuelve a comprobar la huella del soporte. Validar resultados no emite pagos ni transacciones.
4. En **Mi impacto**, el perfil con un aporte confirmado puede consultar resultados, metas, método y fecha de validación, y guardar un informe en PDF. Cada cifra corresponde a toda la campaña. El panel de Fundación suma únicamente el último acumulado validado por proyecto. No se deduplican personas entre campañas.

### Ensayo con datos inventados

Define metas de 40 personas, 3 jornadas y 100 kg. Envía el [primer registro](demo/Impacto-jornada-1.pdf) con 18 personas, 1 jornada y 40 kg. Valídalo en Fundación. Luego envía el [segundo registro](demo/Impacto-jornada-2.pdf) con **32 personas, 2 jornadas y 85 kg**. Mientras esté en revisión, Mi impacto conserva las primeras cifras. Al aprobarlo, se reemplazan los acumulados anteriores.

Los informes se guardan en el servidor del prototipo. La vista del donante filtra los informes no validados, pero la API de la demo comparte el expediente entre los perfiles de prueba. Usa solo datos ficticios sin información personal. Stellar registra los movimientos del escrow y no acredita estos resultados sociales o ambientales.

## Certificados de donación de prueba

1. En **Mi impacto**, selecciona el perfil de prueba que hizo el aporte. El comprobante se genera al confirmar el depósito. Para pedir un certificado, pulsa **Solicitar certificado** e introduce el documento ficticio indicado.
2. En **Fundación → Certificados**, abre la solicitud pendiente y contrasta titular, importe y referencia con el depósito. La operación requiere la clave de revisión local o la confirmación de rol en el modo por invitación.
3. Puedes devolver la solicitud con un motivo y el donante podrá volver a enviarla. Al emitir, se asigna un número único y se conservan la fecha, el importe bruto y el identificador de la transacción.
4. En **Mi impacto → Actualizar → Ver certificado**, selecciona **Imprimir o guardar PDF**. Para cotejar el documento, busca su número en Fundación y compara los datos. El enlace de Stellar comprueba el depósito. El registro del certificado vive en Renova y no se firma ni se publica en Stellar.

Los certificados son simulaciones sin validez tributaria. Las solicitudes no afectan la custodia, los desembolsos ni el total recaudado. El flujo requiere el servidor de la aplicación.

## Presupuesto bruto y neto

El editor de campaña muestra la comisión estimada por hito y el neto previsto si se libera la meta completa. En el ejemplo de $1.000.000 COP ilustrativos, los tres pagos descuentan $1.500, $750 y $750. El colectivo recibe el equivalente a $997.000. El aporte certificado sigue siendo el bruto.

Para recibir al menos $1.000.000 netos, la meta bruta mínima es $1.003.010. La sugerencia redondea hacia arriba al peso entero y no cambia el presupuesto automáticamente. Distribuye la meta bruta entre los hitos antes de solicitar el sello. Las tarifas de red en XLM son independientes.

## Resultado comprobable en Testnet

El [ensayo REST de la demo pública](demo/ensayo-rest.json) ([contrato](https://stellar.expert/explorer/testnet/contract/CDGVZFWFEB3FLDMLTEI3ICB7ZGDI76SAOIMCUUPDCESUQDA4LNIXGF7V)) registró **11 operaciones del escrow**. Una creación, un depósito y tres grupos de evidencia, aprobación y pago. La preparación de cuentas y activos generó operaciones adicionales. El ensayo usó soportes sintéticos de texto. La prueba de Gemini con factura es independiente.

| En orden de ejecución | Bruto USDC | Neto al colectivo | Comisión | Custodia restante |
| --- | ---: | ---: | ---: | ---: |
| [Depósito](https://stellar.expert/explorer/testnet/tx/4785e714ef75b867efa07a6f648eb5441fe7d16a5f7e5d0ed099de236abfe002) | 100 | — | — | 100 |
| [Hito 2 · Sonido](https://stellar.expert/explorer/testnet/tx/43086a79a7f9cd97463ffa2d7d19f32aeee1580e67f52d87d4219c78e088fc9c) | 25 | 24,925 | 0,075 | 75 |
| [Hito 1 · Tambores](https://stellar.expert/explorer/testnet/tx/2f77e1b71133ad0ae319445182eb25aee9abbcf61a15207aec44b0367048f8a5) | 50 | 49,850 | 0,150 | 25 |
| [Hito 3 · Jornada](https://stellar.expert/explorer/testnet/tx/011bb6f68382626f6af82de0537ded1d5eabb0b177b9c8de57346c78bf61acd5) | 25 | 24,925 | 0,075 | 0 |

El colectivo recibió **99,7 USDC de prueba**. El contrato descontó 0,3 USDC en total. Las tarifas de red en XLM son adicionales. Cada unidad de prueba representa $10.000 COP en la interfaz. Esta escala no es una cotización.

## Mapa de rutas

La interfaz usa rutas con `#`. Los enlaces siguientes suponen `npm start` en el puerto 4180. Para consultar el último ensayo REST completado en tu equipo, usa `npm run video` y sustituye el puerto por 4182. La clave `:key` identifica el expediente local y es distinta de la dirección pública del contrato. La app la incluye al seleccionar un proyecto.

| Vista | Ruta | Para qué sirve |
| --- | --- | --- |
| [Inicio](http://127.0.0.1:4180/) | `/` | Elegir organización, donante o Fundación. |
| [Mi proyecto](http://127.0.0.1:4180/#route) | `/#route/:key` | Perfil, plan, prácticas, documentos y solicitud de sello. |
| Portafolio | `/#portfolio/:key` | Editar y descargar la presentación institucional. |
| Banco de la organización | `/#bank/:key` | Estructurar propuestas para convocatorias. |
| Finanzas | `/#finance/:key` | Conciliar desembolsos, comisiones y gastos por hito. |
| [Banco de proyectos](http://127.0.0.1:4180/#explore) | `/#explore` | Buscar causas y filtrar campañas. |
| Campaña | `/#campaign/:key` | Donar, consultar avances, movimientos e informe. |
| Gestión | `/#manage/:key` | Presentar evidencias de un proyecto publicado. |
| [Mi impacto](http://127.0.0.1:4180/#impact) | `/#impact` | Solicitudes, comprobantes y ejecución por donante. |
| [Fundación](http://127.0.0.1:4180/#foundation) | `/#foundation` | Saldos y tareas. |
| [Organizaciones](http://127.0.0.1:4180/#foundation/orgs) | `/#foundation/orgs` | Revisar expedientes y otorgar sellos. |
| [Campañas](http://127.0.0.1:4180/#foundation/campaigns) | `/#foundation/campaigns` | Revisar hitos, recaudo y operaciones. |
| [Donaciones](http://127.0.0.1:4180/#foundation/gifts) | `/#foundation/gifts` | Revisar alertas y decisiones sobre aportes. |
| Certificados | `/#foundation/certificates` | Revisar solicitudes, devolverlas o emitir certificados de prueba. |
| Impacto | `/#foundation/results` | Verificar soportes y validar resultados acumulados. |
| [Evidencias](http://127.0.0.1:4180/#foundation/proofs) | `/#foundation/proofs` | Comprobar archivos, devolver o aprobar. |
| [Pagos](http://127.0.0.1:4180/#foundation/payments) | `/#foundation/payments` | Firmar pagos y consultar desembolsos. |
| [Jurado REST](http://127.0.0.1:4180/jurado-rest) | `/jurado-rest` | Reproducir el ensayo en USDC. |
| [Jurado](http://127.0.0.1:4180/jurado) | `/jurado` | Reproducir USDC o XLM según la configuración. |

## Integración con Stellar

[El servidor Node.js](server.js) coordina las decisiones locales con [el adaptador del contrato](lib/trustless.js). En el flujo REST, [el cliente de Trustless Work](lib/relay.js) envía `x-api-key` únicamente al servidor de Testnet. La [especificación de la API](https://dev.api.trustlesswork.com/docs-json) describe las solicitudes.

| Paso | Endpoint POST en `https://dev.api.trustlesswork.com` | Cuenta de prueba |
| --- | --- | --- |
| Crear contrato | `/deployer/multi-release` | Fundación como plataforma |
| Depositar | `/escrow/multi-release/fund-escrow` | Cuenta asignada al perfil del aportante |
| Registrar estado y huella | `/escrow/multi-release/change-milestone-status` | Organización |
| Aprobar | `/escrow/multi-release/approve-milestone` | Fundación |
| Liberar | `/escrow/multi-release/release-milestone-funds` | Tesorería |
| Enviar cada transacción firmada | `/helper/send-transaction` | Firmante de la operación correspondiente |

La API devuelve la transacción sin firmar en formato XDR. Renova comprueba la cuenta de origen, el contrato, la función, los argumentos y el límite de comisión de red. El servidor local firma con la cuenta de prueba correspondiente y consulta Stellar RPC mediante el hash calculado localmente. Comprueba el código del contrato, los roles, los importes, las huellas, los estados y el saldo. Si el envío queda incierto, consulta la red sin retransmitir automáticamente.

La demo REST prepara líneas de confianza y obtiene USDC de Testnet mediante una operación de cambio con un máximo de 15 XLM de prueba por USDC. Depende de Friendbot, la liquidez disponible, Trustless Work, Stellar RPC y Horizon. Las campañas XLM usan directamente RPC y la [fábrica del manifiesto](contract/trustless-testnet.json).

### Qué se guarda y dónde

| Lugar | Información |
| --- | --- |
| Stellar Testnet | Cuentas públicas, contrato, estado del hito, huella, importes y transacciones. |
| `.local/` | Expedientes, solicitudes, documentos, archivos, evaluaciones, PIN y cuentas desechables de la instancia. |
| Navegador | Borradores del plan y preferencias de la interfaz. |
| Gemini, con consentimiento | Datos del ejercicio o contenido del soporte y contexto de la entrega. Los documentos de acreditación quedan fuera del Coach. |

### API interna y archivos del proyecto

| Recurso | Responsabilidad |
| --- | --- |
| `GET /api` | Devuelve proyectos, ejemplo y disponibilidad de Gemini. |
| `POST /api` | Ejecuta acciones de perfil, revisión, depósito y pagos. Exige origen local y JSON. |
| `GET /proof/:sha256` | Descarga el soporte asociado a la huella. |
| `GET /check?key=:key` | Lee el contrato y compara el estado con el expediente. |
| `GET /report?key=:key` | Genera el informe HTML del proyecto. |
| [Interfaz](public/app.js) · [Catálogo](public/donor.js) · [Panel](public/panel.js) | Navegación, filtros, seguimiento, tareas y saldos. |
| [Diagnóstico](lib/learning.js) · [Resultados](lib/impact.js) | Ruta sugerida, evaluación inicial y final, metas e informes de impacto. |
| [Gestión](lib/management.js) · [Espacio de trabajo](public/workspace.js) | Portafolio, proyectos, exportaciones y finanzas. |
| [Invitaciones](scripts/invitados.js) · [Límites](lib/limits.js) | Acceso aislado y límites de uso en el servidor opcional. |
| [Escuela](lib/school.js) · [Coach](lib/coach.js) · [Gemini](lib/gemini.js) | Expediente, prácticas, evaluación y consentimiento. |
| [Control de aportes](lib/gate.js) · [Proyecto](lib/project.js) · [Evidencias](lib/evidence.js) | Reglas de negocio y comprobación de soportes. |
| [Stellar](lib/stellar.js) · [Informe](public/report.js) | Cuentas de prueba, confirmación de red y verificador descargable. |

## Pruebas y comandos

Ejecuta los comandos desde la raíz. Los ensayos crean carpetas independientes en `.local/ensayo-XXXXXX`. La disponibilidad histórica depende de la conservación de datos de Testnet.

| Comando | Resultado y efectos |
| --- | --- |
| `npm run demo:recorrido` | Reúne los tres perfiles en una instancia temporal en el puerto 4212. |
| `npm run demo:escuela` | Abre dos expedientes de aprendizaje en el puerto 4211. |
| `npm run demo:organizacion` | Muestra las herramientas institucionales en el puerto 4210. |
| `npm test` | Pruebas locales de reglas, IA simulada, panel, contrato e integración REST. |
| `npm run verify:rest` | Consulta las 11 transacciones REST publicadas, su orden, cuentas y huellas. No firma operaciones. |
| `npm run testnet:rest` | Crea una campaña USDC desde cero. Requiere `.env` con clave REST. Comprueba bloqueos, aprobación, neto, comisión y saldo final. Genera transacciones. |
| `npm run video` | Abre [la app del último ensayo REST cerrado](http://127.0.0.1:4182/) en esta instalación. Requiere haber completado la prueba local. |
| `npm run jurado` | Abre el [presentador guiado](http://127.0.0.1:4287/). El modo en vivo automatiza acciones por pasos y genera transacciones. El ensayo guardado solo reproduce. |
| `npm run verify:gemini` | Realiza tres consultas con datos ficticios. Evalúa prácticas y contrasta la misma factura con dos presupuestos. Requiere clave y consume cuota. |
| `npm run demo:gemini` | Muestra [los resultados guardados](http://127.0.0.1:4181/#route) tras la prueba de Gemini. Volver a evaluar con autorización puede consumir cuota. |
| `npm run testnet` | Ejecuta el ensayo aislado en XLM sin cargar `.env` de la raíz. Evita exportar claves REST al proceso si quieres usar XLM. |
| `npm run verify:flow` | Consulta el [ensayo anterior de 11 transacciones en XLM](demo/ensayo-completo.json). |
| `npm run demo` | Prepara una campaña de ejemplo por script y arranca la app. Puede crear cuentas, contrato y aportes en Testnet. Omite parte del recorrido manual. |

### Si algo falla

- **La página local no abre.** Comprueba que el servidor correspondiente siga activo y que usas su puerto. Los ensayos automáticos y el modo guiado en vivo comparten el puerto interno 4286. Ejecútalos por separado.
- **No hay proyectos.** Crea un perfil o abre la reproducción. Para añadir tres campañas de prueba, detén el servidor y ejecuta `node scripts/catalog.js` seguido de `npm start`. El script puede crear contratos en Testnet.
- **La IA aparece en modo local.** Comprueba la clave, reinicia la app y marca el consentimiento. Los archivos de texto usan siempre lectura local.
- **Se interrumpió el ensayo tras el depósito confirmado.** Revisa el hash en Stellar. Con el nombre de carpeta que imprimió el proceso usa `npm run testnet:rest -- ensayo-XXXXXX` para REST o `npm run testnet -- ensayo-XXXXXX` para XLM. El script exige un aporte enviado y un estado compatible antes de continuar. Si hay diferencias, concilia el registro antes de volver a operar.

### Grabación opcional del ensayo local

[El script de grabación](scripts/record-demo.mjs) genera diez clips sin narración del ensayo reproducible del puerto 4212 y los une con FFmpeg. Es una versión de práctica anterior al pitch final. No necesitas estas herramientas para evaluar la aplicación.

Con Chrome instalado, inicia `npm run demo:recorrido` y en otra terminal, en la raíz del repositorio, ejecuta

```sh
npm install --no-save --package-lock=false playwright ffmpeg-static
node scripts/record-demo.mjs
```

Los clips quedan en `demo/scenes/` y el montaje en `demo/renova-ritmo-final.mp4`. Para repetir la escena 3 usa `node scripts/record-demo.mjs 3` y después `node scripts/record-demo.mjs --join`. Los archivos de edición se excluyen de Git.

### Material histórico

El [video de Trustless Work](demo/Trustless-Work.mp4), su [informe en XLM](demo/trustless.html) y `npm run verify` corresponden a una demostración anterior con dos entregas pagadas. El [primer prototipo](demo/RenovaRitmo.mp4) usaba un [contrato propio en Rust](contract/src/lib.rs) y se consulta con `npm run verify:legacy`. Para la presentación REST utiliza [VIDEO.md](VIDEO.md). Los materiales anteriores incluyen ilustración generada y narración sintética.

## Alcance y límites

Las cuentas de organización, aprobación y tesorería son distintas, pero el servidor local controla sus claves. Una misma persona puede cambiar de perfil. Los documentos y solicitudes son ficticios. El PIN protege algunas acciones y quien conoce la huella puede descargar el soporte local. El comprobante de aporte carece de validez tributaria.

El control de riesgo actúa sobre las solicitudes de la aplicación. No cubre depósitos directos al contrato ni sustituye una verificación real de identidad, beneficiarios o procedencia de fondos. La cadena permite comprobar movimientos y huellas. La Fundación debe confirmar la entrega física.

Para operar con recursos reales habría que separar la custodia de claves, autenticar y autorizar a cada usuario, proteger archivos y datos, establecer conciliación y resolución de disputas y validar los procesos contables y regulatorios con la Fundación.

### Auditoría pública del video

Con el servidor en marcha abre `/auditoria.html` y pulsa **Auditar en Stellar**. En el servidor por invitación esta página es pública y no abre una sesión. También puedes ejecutar `npm run build:pages` y abrir `dist-pages/auditoria.html` en Chrome. No necesitas billetera, claves ni fondos.

- **Video**. La consulta lee 11 operaciones de Testnet, desde la creación hasta el último pago. Compara importes, cuentas de origen y destino, huellas y orden de aprobación por hito. Los 100 USDC incluyen 0,3 de comisión y 99,7 netos para el colectivo.
- **Ensayo de GitHub Pages**. En la campaña o en **Mi impacto**, pulsa **Auditar movimientos en Stellar**. Este ensayo usa otro contrato. Consulta el depósito y las nueve operaciones de sus hitos.
- **Campañas propias**. El mismo enlace abre el informe del proyecto correspondiente dentro de tu espacio. El acceso público sin invitación queda limitado al ejemplo del video.

El saldo mostrado surge de los movimientos incluidos. Para consultar el estado actual del contrato utiliza la opción de verificación de la campaña en el servidor. Si Horizon no conserva el historial o falla la conexión, el resultado queda sin verificar. Las huellas permiten comprobar que un archivo coincide con el registrado. La Fundación sigue evaluando su contenido.

### Sello Renova verificable en Stellar Testnet

La Fundación revisa los tres documentos, las prácticas y el plan en **Organizaciones → Otorgar Sello Renova**. Al confirmar desde la app, la cuenta de prueba del espacio firma una operación Stellar `manageData`. Un identificador aleatorio y una huella vinculan el aval al proyecto, su plan y el emisor. Los archivos y datos personales quedan fuera de la red.

Antes de crear el escrow, el servidor comprueba que el plan conserva su huella y que la cuenta emisora aún mantiene el registro. Un aval retirado o un plan alterado bloquean la publicación. En un expediente aprobado anteriormente, la Fundación puede elegir **Registrar sello local en Stellar**. Puede retirar el sello antes de publicar y solicitar una nueva revisión. Esta regla se aplica en la app y no modifica contratos de custodia existentes.

**Prueba pública independiente del video**. Abre `/sello.html` en el servidor o `dist-pages/sello.html` después de `npm run build:pages`. Pulsa **Verificar en Stellar**. El navegador consulta la emisión y el estado actual mediante Horizon. [Primera emisión](https://stellar.expert/explorer/testnet/tx/7b0c73244ab2bcc028be6122a17415f8e02da5cf3c1a921f7231a6196e7daa4c) · [Retiro](https://stellar.expert/explorer/testnet/tx/a13b756f57461c8f351223c3f69d0714ce6fbfdf7d89132d1be5140eee5b6d2d) · [Nueva emisión](https://stellar.expert/explorer/testnet/tx/2400bafeef857922d87ae1cdf6b44a64181a72fd96ac8bd7a07f2307ad359020).

Para repetir el ejercicio ejecuta `node scripts/test-seal.js` desde la raíz. Genera una organización ficticia en un espacio aislado, emite el sello, comprueba un cambio de presupuesto, revoca y vuelve a emitir. Las cuentas de prueba las administra el servidor. La verificación acredita el registro de esa cuenta y su vigencia. La identidad de la Fundación real y la veracidad de los documentos requieren revisión independiente.

# Renova Ritmo · Guía de grabación

Una campaña de un millón de pesos ilustrativos, tres entregas y una pregunta para el jurado. **¿Se puede pagar el parlante sin adelantar el dinero de los tambores?**

## Preparar las tomas de los tres perfiles

Ejecuta **npm run demo:recorrido** y abre [Renova Ritmo](http://127.0.0.1:4212/). Graba la portada, la Escuela, las tareas de Fundación y **Mi impacto** usando el selector de perfil de la cabecera. En móvil, usa “Sección del panel” para cambiar de bandeja. El [ensayo paso a paso](README.md#ensayar-los-tres-perfiles-en-una-sola-sesión) usa expedientes de muestra y una campaña cerrada. Presenta sus pagos como transacciones anteriores de Testnet. Para mostrar el orden de los desembolsos, sigue el guion de abajo.

## Antes de grabar

El guion dura unos tres minutos. Es una propuesta de duración. Ajusta el montaje si la convocatoria pide otro límite. La app y la presentación local se abren en este equipo. Para compartir con el jurado, envía el video y el enlace público de Stellar.

1. Abre [Inicio](http://127.0.0.1:4182/), [Demo REST](http://127.0.0.1:4182/jurado-rest), [Mi impacto](http://127.0.0.1:4182/#impact) y [Campaña](http://127.0.0.1:4182/#campaign/c9dba066-9d1e-48a0-9e51-1aa06e5175fe) en pestañas separadas. En la campaña ubica **Verificar en Stellar**. Deja listo el informe.
2. Ensaya la presentación con las flechas ← y →. Cada tramo de la barra inferior abre una pantalla. El ensayo REST reproduce operaciones ya confirmadas. No necesitas volver a enviar dinero ni esperar una transacción mientras grabas.
3. Graba en horizontal, preferiblemente a 1920 × 1080. Usa F11, silencia notificaciones, activa el micrófono y haz una prueba de diez segundos. En Windows puedes usar la herramienta Recortes en modo video. Selecciona solo el navegador. No muestres la consola, el archivo .env, claves, PIN ni documentos reales.
4. En la primera toma muestra el rótulo **Stellar Testnet · Fondos de prueba · Reproducción de operaciones confirmadas**. Usa una pausa antes y después del primer pago. Si cambias de pestaña, deja dos segundos para que se pueda leer el saldo.
5. Guarda una copia local del recorrido Renova-REST.html y del Informe-REST.html. El recorrido funciona sin conexión. El explorador y la verificación contra Stellar necesitan internet.

## Guion de tres minutos

### 0:00–0:20 · Inicio y problema

**Muestra** la portada, desplázate hasta las tres entradas y abre la primera pantalla del recorrido.

> ¿Cómo sabemos que una donación se convirtió en instrumentos para el barrio? En el Atlántico hay colectivos con proyectos valiosos que necesitan apoyo para formularlos y llevar sus cuentas. Reciclando Sonrisas necesita documentar los desembolsos. Renova Ritmo conecta esas dos necesidades con el seguimiento que espera quien dona.

### 0:20–0:48 · Organización y sello

**Muestra** las pantallas 2 y 3. Señala el presupuesto, los tres módulos y el sello. Si grabaste la creación manual, intercala aquí el formulario con el ejemplo.

> EcoRitmo quiere hacer jornadas de reciclaje con música. Presenta sus documentos y divide la meta de un millón en tres hitos. Quinientos mil para tambores, doscientos cincuenta mil para sonido y otros doscientos cincuenta mil para la jornada. En la Escuela aprende a comunicar la idea, definir entregas y registrar gastos. La Fundación revisa el expediente y decide si otorga el Sello Renova.

### 0:48–1:15 · Contrato y aporte

**Muestra** las pantallas 4, 5 y 6. Espera un instante en el aporte pendiente, avanza y deja que aparezca el confeti.

> Esta es una reproducción de nuestra prueba en Stellar Testnet. Mediante la API REST de Trustless Work creamos un contrato con tres pagos independientes. El aporte de Luna activa una revisión por monto. La aplicación detiene el envío. Tras la autorización, Luna confirma y entran cien USDC de prueba. Alcanzamos la meta, pero el colectivo todavía no ha recibido dinero.

### 1:15–1:45 · Evidencia y código

**Muestra** la pantalla 7. Abre **Ver soporte ficticio**, señala la huella y luego abre la explicación de la foto. El ejemplo de texto y el análisis de factura son pruebas distintas.

> El parlante llegó primero. Aquí se ve el soporte de prueba del segundo hito. Renova guarda el archivo fuera de Stellar y registra su huella digital en el contrato. Si fuera una foto, pediríamos escribir el código del hito en un papel y colocarlo junto al objeto. Con autorización, Gemini revisa la evidencia. La decisión sigue en manos de la Fundación.

**Inserto opcional de diez segundos**. Abre [el ensayo independiente de Gemini](http://127.0.0.1:4181/#route). Di «En otra prueba, la misma factura de doscientos cincuenta mil coincidió con su presupuesto y generó una alerta al compararla con trescientos cincuenta mil». No atribuyas el semáforo verde al archivo de texto de Stellar.

### 1:45–2:12 · El momento clave

**Muestra** la pantalla 8 con 100 USDC. Haz una pausa. En la 9 señala el saldo de 75 y los enlaces Evidencia, Aprobación y Pago.

> La Fundación aprobó el soporte. Fíjense en el saldo. Los cien siguen protegidos. Ahora Tesorería firma el pago del sonido. Salen veinticinco y quedan setenta y cinco en custodia. Pagamos el segundo hito antes del primero. El proyecto avanza sin anticipar los recursos de las otras entregas.

### 2:12–2:36 · Cierre de los hitos

**Muestra** las pantallas 10 a 15. En la 12 detente en 25 USDC. En la 15 señala los tres pagos y el saldo cero.

> Después se verifican los tambores y se liberan cincuenta. Los últimos veinticinco corresponden a la jornada. De los cien USDC de prueba, el colectivo recibió noventa y nueve coma siete y la comisión del contrato fue cero coma tres. Cada entrega dejó un soporte, una aprobación y un pago identificables.

### 2:36–3:00 · Comprobación y cierre

**Muestra** Mi impacto con Luna, el comprobante y la campaña. Pulsa **Verificar en Stellar** y enfoca «El registro coincide». Si tienes tiempo, abre el informe descargado y pulsa **Verificar movimientos en Stellar**.

> Luna puede consultar su aporte y seguir cada desembolso. Aquí comparamos la aplicación con el contrato y vemos que coinciden. La tecnología registra el movimiento del dinero. La Fundación verifica que la entrega exista. Así, el colectivo aprende a gestionar su proyecto y el donante puede comprobar qué pasó con su aporte.

## Cómo se usa la aplicación completa

### 1 · Organización

En [Mi proyecto](http://127.0.0.1:4182/#route), elige **Crear perfil** para iniciar otro proyecto. La campaña de la grabación ya está cerrada. Para mostrar solo el formulario puedes abrirlo y cerrarlo sin guardar. Para un ensayo nuevo, usa datos ficticios y graba por separado.

- Completa nombre, municipio, línea, misión y experiencia. Abre Crear plan y **Cargar ejemplo de tambores**. Revisa título, historia, meta, costo de cada hito y entregable. Los costos deben sumar la meta. Cambiar el plan reinicia las prácticas.
- En Escuela Renova define a quién invitarás y con qué mensaje. En formulación elige el parlante y propón factura y prueba de funcionamiento. En contabilidad calcula $500.000 de saldo si se pagara primero el hito de tambores. Es un ejercicio distinto al orden de pago real.
- Usa **Revisar mis prácticas**. Si autorizas Gemini, se envían los datos del ejercicio y puede consumir cuota. Sin autorización hay reglas locales. El Coach da puntajes, recomendaciones y una pregunta. El sistema comprueba las cifras.
- Carga los PDF de ensayo del repositorio para RUT, Cámara de Comercio y aval comunitario. Solicita el sello. Desde Fundación → Organizaciones, revisa los documentos y ejercicios, solicita corrección u otorga el sello con la clave local. No grabes esa clave.
- Vuelve a la organización y pulsa **Revisar y publicar en Testnet**. La publicación crea el contrato. El sello es una decisión del prototipo y no equivale a una certificación externa.

### 2 · Donante

Desde [Proyectos](http://127.0.0.1:4182/#explore), filtra causas, abre una campaña en recaudo y consulta su ficha. Para repetir el caso con una campaña nueva, pulsa Hacer un aporte → Completar → Continuar a verificación. Elige Luna · Persona, documento ficticio DEMO-101, origen Ahorros y declaración de procedencia. En la campaña cerrada solo podrás consultar avances.

- En [Donaciones](http://127.0.0.1:4182/#foundation/gifts), la Fundación ve la solicitud, evalúa alertas y autoriza o rechaza con motivo. La autorización dura 24 horas desde la solicitud. El donante tiene que confirmar el envío.
- En [Mi impacto](http://127.0.0.1:4182/#impact), elige Luna para consultar estados, abrir su comprobante y seguir los pagos. El comprobante de Testnet no es un certificado tributario.
- La verificación usa un registro ficticio y reglas de monto, frecuencia y beneficiario. No acredita identidad real. El filtro pertenece a Renova y no impide transferencias externas hechas directamente al contrato.

### 3 · Organización y prueba de entrega

En una campaña con saldo suficiente y un hito pendiente, entra por **Tengo una organización → Gestionar campaña y evidencias → Ver hitos y evidencias → Subir evidencia**. El código se calcula para el proyecto y el número de hito. Es estable durante los reintentos. Una nueva campaña tendrá otro código.

- Para fotografía, selecciona **Foto del objeto con código**. Copia a mano el código que aparece, ponlo junto al objeto, toma una foto clara donde se vean ambos y evita rostros, menores o datos personales. Adjunta JPG o PNG de hasta 2 MB. Si autorizas el análisis, Gemini lee el objeto, el papel y el código. Renova compara el texto detectado con el valor esperado.
- Código distinto u objeto incompatible pueden dar rojo. Código ausente o papel sin confirmar requieren revisión. Una foto coherente no prueba por sí sola cuándo se tomó ni quién compró el objeto. No hay búsqueda inversa ni verificación forense.
- Para facturas, selecciona **Factura o documento**. Se revisan concepto, importe, fecha y legibilidad. La regla de papel manuscrito corresponde a fotografías. Un archivo TXT utiliza lectura local. La huella SHA-256 permite detectar un archivo idéntico ya presentado, incluso en otra campaña de la misma instancia. Una versión recortada puede tener otra huella.

### 4 · Fundación y Tesorería

El [Panel de Fundación](http://127.0.0.1:4182/#foundation) reúne organizaciones, campañas, donaciones, evidencias y pagos. La bandeja Por atender enlaza las revisiones. Los aportes pendientes se cuentan aparte.

- En [Evidencias](http://127.0.0.1:4182/#foundation/proofs) consulta el original y pulsa Comprobar archivo. Pide corrección sin liberar fondos o confirma la aprobación. La aprobación queda en Stellar y reserva saldo en la app. El semáforo recomienda y puede equivocarse.
- En [Pagos](http://127.0.0.1:4182/#foundation/payments) Tesorería revisa bruto, comisión y neto. Antes de enviar, Renova vuelve a comprobar la evidencia y el estado. Una firma distinta libera el importe de ese hito. Los roles de prueba están en un solo servidor local.
- En la ficha de la campaña, **Verificar en Stellar** consulta el contrato. El informe descargable compara operaciones con el historial de Stellar y permite comparar archivos por su huella. El historial de Testnet puede caducar.

## Preguntas que puede hacer el jurado

**¿Por qué blockchain?** Una base local organiza las solicitudes, pero el donante también puede contrastar depósito, aprobación, pago y saldo con registros externos. Los fondos permanecen en el contrato hasta la liberación según sus reglas.

**¿Qué hace Trustless Work?** Su API REST prepara las operaciones del escrow. Renova valida las instrucciones, firma con cuentas de demostración, envía el sobre firmado mediante la API y consulta Stellar para comprobar el resultado. La API y Stellar tienen funciones diferentes.

**¿Qué queda privado?** Los documentos de identidad, soportes originales, respuestas educativas y análisis se conservan fuera de la cadena. El contrato muestra cuentas públicas, montos, identificadores, estados y huellas. Con consentimiento, el modelo recibe contenido para analizar. Fuera de cadena no significa almacenamiento privado de producción. En la demo hay descargas locales de soportes por huella.

**¿Qué demuestra la prueba?** Once transacciones del escrow. Una creación, un depósito y tres grupos de evidencia, aprobación y liberación. Hay operaciones adicionales de preparación de cuentas y activos de prueba. El depósito representa un millón de COP a escala ficticia. Las comisiones de red en XLM se pagan aparte.

**¿Qué falta para producción?** Identidad y permisos reales, firmas bajo control independiente, controles de cumplimiento y datos personales, almacenamiento protegido, proceso de disputas y conciliación, operación con pesos y certificación institucional. No se ha entregado dinero real ni se ha acreditado una compra física.

## Enlaces públicos del ensayo REST

- [Contrato de Testnet](https://stellar.expert/explorer/testnet/contract/CDGVZFWFEB3FLDMLTEI3ICB7ZGDI76SAOIMCUUPDCESUQDA4LNIXGF7V)
- [Aporte de 100 USDC](https://stellar.expert/explorer/testnet/tx/4785e714ef75b867efa07a6f648eb5441fe7d16a5f7e5d0ed099de236abfe002)
- [Aprobación del sonido](https://stellar.expert/explorer/testnet/tx/08f7edaa950b0979c9281fcc74d2ea49f5f881011c352a93ce200c5c6fff1ea4)
- [Primer pago, hito 2](https://stellar.expert/explorer/testnet/tx/43086a79a7f9cd97463ffa2d7d19f32aeee1580e67f52d87d4219c78e088fc9c)
- [Pago final](https://stellar.expert/explorer/testnet/tx/011bb6f68382626f6af82de0537ded1d5eabb0b177b9c8de57346c78bf61acd5)

Si cierras el servidor, abre el repositorio RenovaRitmo y ejecuta **npm run video** para abrir la última campaña REST completada en el puerto 4182. **npm run demo:gemini** inicia el ensayo de IA guardado en el puerto 4181. En otra instalación puedes abrir Renova-REST.html sin configurar claves. Para crear otro contrato con datos nuevos, usa **npm run testnet:rest**. Esa operación genera nuevas transacciones y cambiará el identificador local del proyecto.

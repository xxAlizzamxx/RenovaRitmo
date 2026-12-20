# Renova Ritmo · Guion de tres minutos

**Para presentar con tiempo limitado**, abre [Demo jurado](http://127.0.0.1:4180/jurado) desde Inicio con la app encendida o abre el archivo independiente Renova-Jurado.html. Pon el navegador en pantalla completa con F11. Usa las flechas ← y → o selecciona un tramo de la barra de progreso. La reproducción usa el ensayo confirmado en Testnet del bloque 6 y no genera movimientos. Las consultas externas requieren internet.

**Para ejecutar una campaña nueva**, inicia `npm run jurado` desde el repositorio y abre [la demo en vivo](http://127.0.0.1:4287/). Los botones ejecutan el flujo guiado contra la API local, con formularios ya diligenciados, permisos de demostración y cuentas ficticias separadas. La instancia local usa los puertos 4286 y 4287. Solo el modo en vivo crea y firma operaciones nuevas en Testnet. Si el tiempo es corto, usa la reproducción y reserva el vivo para preguntas.

## 0–25 segundos · Pasos 1 y 2

> ¿Cómo demuestra una fundación que un aporte se convirtió en instrumentos para el barrio? En Barranquilla, EcoRitmo quiere llevar el reciclaje a más familias con música. Divide su meta de un millón de pesos en tres entregas. Dos tambores, un equipo de sonido y una jornada de reciclaje.

Señala el presupuesto. En este ensayo 100 XLM de prueba representan la meta. La equivalencia es ilustrativa.

## 25–55 segundos · Pasos 3 y 4

> El colectivo presenta sus documentos y practica con su propio proyecto en la Escuela Renova. La Fundación revisa el expediente y otorga el sello. Al publicar, se crea un contrato de Trustless Work en Stellar con un presupuesto por entrega. Una cuenta aprueba y otra paga.

Muestra el enlace al contrato. Si te preguntan por la integración, Renova invoca directamente el contrato Multi-Release V1 mediante el SDK de Stellar y RPC.

## 55–80 segundos · Pasos 5 y 6

> Luna intenta donar. El monto y el acumulado activan dos alertas. Mientras la Fundación revisa el origen del aporte, la aplicación bloquea el envío. Tras la autorización, Luna confirma. Ya tenemos el cien por ciento de la meta, pero el colectivo todavía no ha recibido dinero.

Deja que aparezca el confeti. Las alertas usan reglas y datos ficticios. No acreditan identidad real ni cumplimiento normativo.

## 80–130 segundos · Pasos 7 a 9

> El sonido llegó antes que los tambores. ¿Tenemos que esperar? Veamos el soporte del segundo hito. El archivo queda fuera de Stellar. Su huella permite detectar si alguien lo cambia. La Fundación aprueba la evidencia y los cien XLM siguen protegidos. Ahora firma Tesorería.

Abre **Ver soporte ficticio** y señala el código. Avanza hasta que aparezcan 75 XLM en custodia. Haz una pausa.

> Se pagaron únicamente los 25 XLM de sonido. Los otros 75 siguen protegidos para los tambores y la jornada.

## 130–165 segundos · Pasos 10 a 15

> Repetimos la revisión y la firma para las dos entregas restantes. El saldo baja a 25 y finalmente a cero. El colectivo recibió 99,7 XLM. La comisión del contrato fue de 0,3 XLM. El informe reúne los movimientos para que el donante pueda comprobarlos.

Descarga el informe y abre un enlace al pago si hay conexión. La prueba automatiza los roles desde un servidor local. La lectura de evidencias se hizo localmente, sin Gemini.

## 165–180 segundos · Cierre

> Para la comunidad, Renova convierte una idea en un proyecto financiable. Para Reciclando Sonrisas, deja una historia verificable de cada desembolso. Para quien dona, responde la pregunta más importante. ¿Qué pasó con mi aporte?

## Si algo se demora

- En vivo, selecciona **Ver ensayo guardado** y aclara que mostrarás una ejecución anterior. Una operación que ya se envió puede terminar mientras presentas. **Volver al vivo** recupera el avance de la sesión.
- El recorrido en vivo tiene una ejecución por proceso. Actualizar la página no reinicia el contrato. Después de terminar, detén la consola con Ctrl+C y vuelve a iniciar `npm run jurado` para una campaña nueva.
- Ante un error de confirmación revisa la consola y el contrato antes de volver a operar. El informe descargado en vivo corresponde a la campaña nueva. La reproducción y su informe siempre corresponden al ejemplo guardado.
- La cadena prueba movimientos y huellas. Verificar la entrega física sigue siendo responsabilidad de la Fundación.


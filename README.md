# Renova Ritmo

**Una donación para comprar tambores se puede seguir hasta el acta de entrega.** Una organización de Barranquilla aprende a administrar los recursos, recibe el Sello Renova y publica su presupuesto. Reciclando Sonrisas revisa cada entrega. El contrato de Stellar solo paga el hito aprobado.

[Ver o descargar el video de 1 min 49 s](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/RenovaRitmo.mp4) · [Descargar el informe interactivo](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/informe.html) · [Abrir el contrato](https://stellar.expert/explorer/testnet/contract/CBGJOVSH24IUTEWHLBQGC5MQIEEIG5EB3N657S4QC5M25K7IDGRBWNL2)

![Campaña Tambores para el cambio](demo/campana.png)

## Una prueba para el jurado

1. Descarga [el informe HTML](demo/informe.html) y abre el archivo en tu navegador. Se puede leer sin servidor.
2. Pulsa **Verificar movimientos en Stellar** con conexión a internet. El navegador consulta Horizon para comparar transferencias y huellas de aprobación con los movimientos incluidos.
3. Descarga [el acta ficticia](https://github.com/xxAlizzamxx/RenovaRitmo/raw/refs/heads/main/demo/acta-entrega.txt) sin modificarla y selecciónala en el primer hito. El navegador comprueba localmente su huella SHA-256. Cambia una letra en una copia y prueba de nuevo.
4. Consulta [la transacción de pago](https://stellar.expert/explorer/testnet/tx/7f69d0319f0dacf053b725e97d725139e930e152d0ace9cc4176544b3d13e96c) o [los datos de Horizon](https://horizon-testnet.stellar.org/transactions/7f69d0319f0dacf053b725e97d725139e930e152d0ace9cc4176544b3d13e96c/operations). El movimiento de 50 XLM sale del contrato y llega al colectivo.

| Momento del video | Recaudado | Liberado | En custodia |
| --- | ---: | ---: | ---: |
| [Aporte inicial](https://stellar.expert/explorer/testnet/tx/2f76ac5a6bc1904a612a8d29b28de671535cbb41e31ca2af06f34f61dfa582fa) | 65 XLM | 0 XLM | 65 XLM |
| [Cotización devuelta para corrección](https://stellar.expert/explorer/testnet/tx/ae1852ca24735f4e89d3d6ae7e6385b482c07d388d2f5c3c8ba2986153f5ef9f) | 65 XLM | 0 XLM | 65 XLM |
| Factura y acta aprobadas | 65 XLM | 50 XLM | 15 XLM |

La escala ilustrativa es de 10.000 COP por cada XLM de Testnet. La campaña propone 500.000 COP para tambores, 250.000 para sonido y 250.000 para la primera jornada. Todas las operaciones usan activos de prueba sin valor comercial.

## Ejecutar la aplicación

Usa Node.js 24, npm y conexión a internet. El repositorio incluye el contrato compilado para que puedas probarlo sin instalar Rust.

```sh
git clone https://github.com/xxAlizzamxx/RenovaRitmo.git
cd RenovaRitmo
npm ci
npm run demo
```

Abre [la aplicación local](http://127.0.0.1:4180). El primer inicio crea tres cuentas de prueba, las financia con Friendbot, despliega un contrato nuevo y registra dos aportes. El proyecto de práctica empieza con 65 XLM en custodia para que puedas decidir el primer pago. La campaña grabada en video tiene su propio contrato. Para volver a abrir el servidor con los datos guardados basta con `npm start`.

- **Organización.** Abre Ruta Renova y elige Nuevo proyecto. Completa marketing digital, formulación y contabilidad. En Fundación otorga el sello. Regresa a la ruta para crear la campaña y cargar el ejemplo o escribir tu propio presupuesto.
- **Donante.** En Campaña, elige Hacer un aporte. Descarga el comprobante de prueba desde Movimientos. La opción de imprimir permite guardarlo en PDF.
- **Evidencias.** En el primer hito, sube un soporte ficticio y describe la entrega. Desde Fundación descarga el archivo, verifica su contenido y pide una corrección o aprueba el pago. El contrato permite liberar únicamente el siguiente hito cubierto.
- **Transparencia.** Consulta el contrato desde Verificar en Stellar o descarga el informe. El informe refleja el momento de su descarga. La verificación compara las operaciones incluidas y no garantiza que el historial esté completo.

## Pruebas y compilación

```sh
npm test
npm run verify
```

Las pruebas locales aíslan los datos y sustituyen la red. Cubren formación, sello, límites del presupuesto, fondos insuficientes, fallos de red, correcciones y pagos repetidos. El segundo comando lee el contrato del video desde Stellar Testnet y contrasta la primera evidencia con el archivo del repositorio. La disponibilidad del historial depende de Testnet y sus reinicios.

Para recompilar el contrato con Rust y Stellar CLI 30.1.0, ejecuta `rustup target add wasm32v1-none` y luego `npm run contract`. El paso posterior copia el binario a `contract/renova_ritmo.wasm`.

## Alcance y privacidad

- [Soroban en Rust](contract/src/lib.rs) fija el presupuesto, el token y las cuentas. El aportante autoriza el depósito, el colectivo registra la huella y la fundación firma la decisión sobre el índice y la huella exactos. Una corrección elimina la solicitud de pago pendiente. El contrato conserva las huellas aprobadas.
- [El servicio local](lib/project.js) valida la ruta y el sello, guarda archivos y crea comprobantes ilustrativos. La aplicación asume que la fundación verificó al donante. El sello y los certificados son de demostración. El sello se almacena fuera de la cadena.
- Las claves desechables, soportes y datos se guardan en `.local/`, excluido de Git. Usa solo datos ficticios y documentos anonimizados. En la red se ven direcciones de prueba, cantidades, índices, decisiones y huellas. Una huella prueba integridad, no la veracidad de una factura.
- El selector de funciones sirve para una demo guiada. El mismo servidor firma por las tres cuentas. Mantén el servidor en localhost. Para operar con personas reales se requieren identidades separadas, gestión segura de claves, revisión normativa y del contrato, controles de acceso, recuperación ante fallos, renovación de almacenamiento y reglas de reembolso.
- Ejecuta una sola instancia por carpeta. Si hay una confirmación pendiente, comprueba la transacción y el saldo antes de reintentar. La red y el archivo local pueden quedar desincronizados si se interrumpe el proceso.

Proyecto individual de [@xxAlizzamxx](https://github.com/xxAlizzamxx) para Bloque Solidario. Prototipo con asistencia de IA, ilustración original generada y narración sintética en español.

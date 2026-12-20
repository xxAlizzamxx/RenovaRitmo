# Prueba completa por invitación

GitHub Pages sigue mostrando el ensayo ya ejecutado. Este modo adicional usa el servidor de Renova Ritmo. Cada invitación abre un espacio con sus propios proyectos, archivos y cuentas de Stellar Testnet. Compartir un código equivale a compartir el espacio. Dentro de él, una persona puede representar a la organización, el donante, la Fundación y Tesorería. Es una simulación de roles para el jurado.

## Preparar el servidor

Usa Node.js 22 actualizado o 24, una única instancia con disco persistente y un dominio HTTPS en la raíz. Ejecuta `npm ci` y configura estas variables en el entorno privado del proceso. El acceso por invitación no carga el archivo `.env` del proyecto.

| Variable | Configuración |
| --- | --- |
| `RENOVA_ORIGIN` | Origen exacto del enlace HTTPS sin ruta ni barra final. Si se omite, el servidor solo escucha en 127.0.0.1. |
| `PORT` | Puerto que entrega el alojamiento. Por defecto 4280. |
| `RENOVA_DATA` | Directorio privado persistente y escribible fuera de los archivos públicos. Obligatorio en HTTPS. |
| `RENOVA_INVITES` | Entre uno y cinco códigos aleatorios separados por comas. Genera uno por jurado. |
| `GEMINI_API_KEY` | Clave privada para las evaluaciones con consentimiento. |
| `GEMINI_MODEL` | Opcional. Usa el modelo de la cuenta configurada. |
| `TRUSTLESS_WORK_API_KEY` | Clave de desarrollo de Trustless Work para Testnet. Usa una clave nueva si la anterior fue compartida. |

Genera cada invitación en una terminal privada con `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. No añadas los códigos al repositorio ni a la URL.

Arranca con `npm run start:jurado`. El proxy HTTPS debe conservar el encabezado Host, admitir cargas de 2,8 MB y esperar la confirmación de Testnet. Usa `GET /health` para comprobar el proceso por el dominio configurado. Solo el puerto del acceso por invitación debe estar publicado. Desactiva el registro de cuerpos y cookies en el proxy.

Para probar sin publicar, configura solo `RENOVA_INVITES` y abre http://127.0.0.1:4280/ tras el arranque. Sin claves, el Coach usa reglas locales y el flujo de publicación puede usar el contrato de prueba directo en XLM. Evita publicar una campaña si tu intención es ensayar sin operaciones de red.

## Recorrido para el jurado

1. Abre el enlace e introduce la invitación. En **Archivos de ejemplo** descarga los tres PDF ficticios.
2. Entra como organización, crea tu perfil, adjunta los documentos y formula la campaña. Para empezar, usa una meta de 1.000.000 COP con tres entregas de 500.000, 250.000 y 250.000.
3. Completa las tres prácticas de Escuela Renova. Autoriza el Coach si quieres consultar Gemini. Comprueba el motor indicado en el resultado, porque ante errores puede haber una evaluación local.
4. Solicita el sello. Cambia a Fundación, revisa el expediente y marca la confirmación de rol. Vuelve a Organización y publica. Este paso crea el escrow de prueba.
5. Como donante, elige la campaña y usa los datos ficticios indicados. Si el aporte queda pendiente, decide desde Fundación y vuelve a Donante para confirmar el envío.
6. Como organización, presenta una evidencia por hito. Para probar visión usa una foto del entregable con el código escrito a mano o una factura ficticia en PDF o imagen. Activa el consentimiento. Los TXT se procesan localmente.
7. En Fundación, revisa el semáforo y verifica el archivo. Aprueba la entrega y después libera el pago como Tesorería. Consulta Mi impacto y contrasta el informe con Stellar. Si se interrumpe una operación, comprueba su estado antes de repetirla.
8. Pulsa **Salir**. Puedes volver con la misma invitación. Una nueva entrada invalida la sesión anterior. Reiniciar el servidor exige volver a entrar.

## Límites y cierre

Cada invitación admite tres proyectos en total. Por día UTC permite 12 solicitudes a Gemini, 100 llamadas REST a Trustless Work, 180 solicitudes al formulario de la API y 60 consultas al contrato. Incluye intentos fallidos. Una operación puede necesitar varias llamadas. Estas cuotas internas no sustituyen los límites del proveedor.

La sesión dura cuatro horas. Para revocar invitaciones, retíralas de la configuración y reinicia el proceso. Revocar el acceso no borra la carpeta. Al terminar el evento, retira el servicio y elimina los datos de prueba que ya no necesites. Las operaciones públicas de Testnet tienen su propio historial. Nunca uses documentos reales, fotografías de menores ni fondos reales.

Antes de compartir el enlace, comprueba con una invitación de prueba el Coach y la visión con Gemini, la creación de un contrato y el pago de un hito en Testnet. `npm test` comprueba el aislamiento y el flujo hasta el sello sin invocar esos servicios.

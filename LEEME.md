# Sellos del camp

App para marcar sellos desde los teléfonos y ver el avance en vivo en el PC. El pasaporte de papel sigue siendo el registro oficial.

## Novedades de la versión 1.7.1

- Jueves: después de la clase, cada equipo elige entre ganar sellos con las misiones y mini proyectos o avanzar en su proyecto. En ese rato la app no avisa que alguien lleva mucho tiempo sin sellos.
- Si ya cambiaste el horario del jueves en la app, usa **Volver al horario original** para cargar el nuevo.

## Novedades de la versión 1.7.0

- El llavero de edición especial ahora se gana con 30 sellos.

## Novedades de la versión 1.6.0

- El horario de cada día trae los tiempos nuevos: bienvenida y actividad el lunes, 25 minutos para el plano el miércoles, y proyecto casi todo el jueves. Los días que ya cambiaste en la app conservan tu versión: usa **Volver al horario original** para cargar la nueva.

## Novedades de la versión 1.5.0

- **Ayudantes:** se agregan y se quitan en **Ajustes**, o cada quien escribe su nombre al entrar. Todos usan la misma clave.
- **Asistencia:** primero se pasa la lista del día y después se arman los equipos. La ruleta no gira hasta que todos estén marcados como presentes o ausentes, y reparte solo a los presentes.
- **Horario:** se edita por día, se actualiza en todos los dispositivos y tiene vista de proyector con reloj y tiempo restante.
- **Ajustes** ahora se abre con el botón de la esquina superior derecha.

Para actualizar: sube los archivos a GitHub (paso 2). Las reglas de Firestore no cambian.

## Ya está hecho

- Proyecto de Firebase `academia-stem-uc` y base de datos Firestore en modo producción.
- Ingreso con correo y contraseña activado, con el usuario compartido `ayudantes@robokoi.cl`.
- `firebase-config.js` completo.
- Repositorio `RoboKoi-Academy/sellos` creado.

## Lo que falta

### 1. Publicar las reglas

1. Entra a la consola de Firebase, proyecto `academia-stem-uc`.
2. Abre **Databases & Storage > Firestore > Rules** (Reglas).
3. Borra lo que hay, pega todo el contenido de `firestore.rules` y pulsa **Publish** (Publicar).

Los cambios pueden tardar un minuto en aplicarse, y hasta 10 en pantallas ya abiertas. Sin este paso la app muestra "La base de datos rechazó el acceso".

### 2. Subir los archivos a GitHub

1. Descomprime el zip y abre la carpeta `sellos`.
2. En https://github.com/RoboKoi-Academy/sellos elige **Add file > Upload files**.
3. Arrastra **el contenido** de la carpeta, no la carpeta: `index.html` tiene que quedar en la raíz. Incluye `fonts`, `icons` y `vendor`.
4. Escribe un mensaje y confirma en la rama `main`.

Con el plan gratuito de organizaciones, el repositorio tiene que ser **público** para usar Pages. No subas nombres, respaldos ni la clave.

### 3. Activar Pages

1. En el repositorio: **Settings > Pages**.
2. En **Build and deployment**, elige **Source: Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
4. Espera hasta 10 minutos. La dirección será https://robokoi-academy.github.io/sellos/

### 4. Primera entrada

1. Abre la dirección en el PC y escribe la clave del camp.
2. Elige quién eres y entra a **Alumnos > Editar lista**.
3. Pega los nombres de pila, uno por línea, y toca **Agregar la lista**. Si aparecen nombres de ejemplo de la versión anterior, toca **Quitarlos**.

### 5. Instalar en cada teléfono (con señal)

1. Abre la dirección en Chrome y entra con la clave. Se pide una sola vez.
2. En **Ajustes** toca **Instalar la app**. Si no aparece: menú de tres puntos de Chrome > **Instalar y crear acceso directo** > **Instalar**.
3. Ábrela una vez desde el ícono antes de bajar al subterráneo.

## Ensayo antes del lunes 11

- [ ] Con una clave equivocada no deja entrar.
- [ ] Sellas en un teléfono y aparece en otro teléfono y en el PC.
- [ ] Dos personas sellan al mismo alumno a la vez y quedan los dos sellos.
- [ ] En modo avión: cierras la app, la abres, sellas y dice "Sin conexión: 3 pendientes".
- [ ] Quitas el modo avión y pasa a "Guardado". Los sellos aparecen en el PC.
- [ ] Cambias el horario en un teléfono y cambia en el proyector.
- [ ] El modo Proyector se lee desde el fondo de la sala.
- [ ] Hora y zona horaria automáticas en todos los teléfonos.
- [ ] Al terminar: **Ajustes > Borrar datos**. Pide la clave del camp, un respaldo y escribir BORRAR.

## Durante el camp

- Para sellar: misión, alumnos, **Sellar**. Si el mismo equipo hace otra misión, usa **Los mismos de recién**. Hay 10 segundos para deshacer. Después se corrige en **Alumnos** o en **Ajustes > Historial**.
- Al partir el día: **Asistencia > Pasar lista**. Con **Todos presentes** marcas a todo el curso y después corriges a quienes faltaron.
- **Asistencia > Equipos** arma los equipos del día y evita repetir compañeros de otros días. Elige cuántas personas van por equipo, distinto cada día si quieres.
- Si alguien llega tarde, márcalo presente: aparece en **Sin equipo** y lo mueves a uno, sin sortear de nuevo.
- **Horario:** con −5 y +5 alargas o acortas un bloque y se corre lo que sigue. Los bloques de tipo Misiones definen cuándo sale el aviso de rato sin sellos.
- Para proyectar el horario en otra pestaña del navegador, abre https://robokoi-academy.github.io/sellos/#horario-proyector
- Los únicos equipos fijos son los del proyecto final, en **Proyecto**.
- No cierres sesión ni borres los datos de Chrome si hay cambios pendientes.
- Guarda un respaldo al cerrar cada día (**Ajustes > Respaldo**).
- Viernes: en **Proyecto** se marcan los componentes de cada equipo (Oro), y en **Alumnos > Premios por entregar** está lo pendiente.

## Al terminar

1. Guarda un respaldo si lo necesitas, fuera de GitHub.
2. **Ajustes > Borrar datos > Terminar el camp**.
3. Cierra sesión en cada dispositivo: borra la copia local con los nombres.

## Seguridad

- Los datos de `firebase-config.js` pueden ser públicos: identifican el proyecto, no dan acceso. El acceso lo controlan las reglas.
- Usa una clave larga, porque la página es pública. Si se filtra, cámbiala en Firebase y vuelve a entrar en cada dispositivo.
- Cualquiera puede crearse una cuenta en un proyecto con correo y contraseña. No le sirve de nada: las reglas solo aceptan `ayudantes@robokoi.cl`.
- Quien controle ese buzón podría pedir un cambio de contraseña. Asegúrate de que el dominio `robokoi.cl` sea de ustedes. Si no lo es, crea el usuario con un correo que controlen y cámbialo en `firebase-config.js` y `firestore.rules`.
- Google documenta cómo desactivar la creación de cuentas para Identity Platform, la versión ampliada de Authentication. No encontré documentación oficial que lo confirme para un proyecto normal de Firebase. Es opcional.
- El ingreso con contraseña no figura entre los métodos que exigen autorizar el dominio en Firebase.

## Uso del plan gratuito

El plan gratuito da 50.000 lecturas y 20.000 escrituras al día. Con 5 dispositivos, un día cargado ronda 500 escrituras y 7.000 lecturas.

## Si cambias un archivo

Sube el número de versión en dos lugares: `V` en `sw.js` y los dos `?v=` de `index.html`. Los teléfonos mostrarán "Hay una versión nueva: Actualizar". `firebase-config.js` no necesita cambio de versión.

## Modo demo

Agrega `?demo` a la dirección, o usa el enlace de la pantalla de entrada. Los datos quedan solo en ese navegador y nunca se mezclan con los reales.

## Fuentes oficiales

- [Reglas de Firestore](https://firebase.google.com/docs/firestore/security/get-started)
- [Límites gratuitos de Firestore](https://firebase.google.com/docs/firestore/pricing)
- [Claves de API de Firebase](https://firebase.google.com/docs/projects/api-keys)
- [Dominios autorizados](https://firebase.google.com/docs/auth/faq-and-troubleshooting)
- [Desactivar acciones de usuario en Identity Platform](https://docs.cloud.google.com/identity-platform/docs/concepts-manage-users)
- [Crear un sitio de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Instalar apps web en Android](https://support.google.com/chrome/answer/9658361?hl=es-419&co=GENIE.Platform%3DAndroid)

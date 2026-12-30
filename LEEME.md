# Sellos del camp

App para marcar sellos desde los teléfonos y ver el avance en vivo en el PC. El pasaporte de papel sigue siendo el registro oficial.

## Novedades de la versión 2.1

- **Stock:** pantalla nueva, toda en una sola página. Arriba se ve lo gastado, lo que falta conseguir, lo que hay que devolver, lo perdido y lo impreso en 3D.
- **Por día:** parte mostrando lo que se usa hoy, con un color según si falta, alcanza justo o está bien. **Todo** muestra el camp completo, y el buscador busca en todas las cosas.
- **Al día en un toque:** **−** cuando algo se pierde o se rompe (se suma en Perdido o roto) y **+** si aparece o llega uno más. Al tocar el nombre se puede contar de nuevo, anotar varias, prestar o cambiar cuántas se usan por día.
- **Prestado:** lo que nos prestaron y hay que devolver, por persona, y lo que prestamos nosotros.
- **Gastos:** cada gasto queda con su monto y quién pagó, contra el presupuesto.
- **Impreso en 3D:** se anota lo que ya está impreso sin pedido, por cosa y color. Al elegir los colores de un premio, la app muestra qué ya está impreso y lo usa antes de mandar a imprimir. Una pieza que queda sin dueño porque cambió el pedido también aparece ahí.
- Parte con la lista de materiales del 30 de diciembre. Desde que la suban, el stock se lleva en la app: los cambios posteriores en la lista de materiales no llegan solos.
- «Borrar todos los sellos» no toca el inventario. El respaldo lo incluye.

Para actualizar: sube los archivos a GitHub (paso 2), incluidos `inventario.js` y `icons/cosas.webp`. **Las reglas de Firestore no cambian.** Toca **Actualizar** en todos los dispositivos.

## Novedades de la versión 2.0

- **Bases de trofeos:** al entregar una base, sus mini-trofeos (hasta 4) también quedan entregados y salen de **Premios por entregar**. Antes seguían ahí. **Deshacer** devuelve la base y los mini-trofeos.
- Las bases ahora aparecen en **Premios por entregar**, junto a los demás premios. Da lo mismo marcar la entrega ahí o en **Impresión 3D**.
- Si ya entregaste algunos mini-trofeos sueltos, la base marca solo los que faltan.

- **Copas en láser:** en **Alumnos > Copas en láser** se ve cuántas copas cortar de cada componente. El jueves, marquen en **Proyecto** lo que usará cada equipo: con eso y los sellos de cada alumno sale la cuenta.
- Se puede contar también a quienes les falta 1 sello, agregar repuesto y poner la medida del MDF. La app arma las tandas y entrega el archivo de cada una en SVG o DXF, a escala real.
- Con **Ya la corté**, esas copas se descuentan. Si después cambia algo, aparecen solo las que faltan.
- Marcar un componente da el Oro de inmediato. Si el viernes un equipo no lo usa, desmárquenlo.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.** Toca **Actualizar** en todos los dispositivos.

## Novedades de la versión 1.10.0

- **Filamento que queda:** en **Alumnos > Impresión 3D** se ve cuánto queda de cada color, cuánto está apartado para pedidos en cola y qué colores conviene ofrecer primero. Al elegir colores, los que no alcanzan aparecen bloqueados.
- Parte con lo que había el 29 de diciembre: 2 kg de naranjo, 1 kg de rosado, 500 g de azul y 500 g de blanco. Cada placa que parte desde la app se descuenta sola.
- Lo impreso aparte, como los demos, se descuenta con **Ajustar**. Ahí también se corrige el total si pesan el rollo.
- «Borrar todos los sellos» no cambia el filamento.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.** Toca **Actualizar** en todos los dispositivos.

## Novedades de la versión 1.9.0

- **Impresión 3D:** en **Alumnos > Impresión 3D** aparece cada premio impreso que alguien ganó. Con **Elegir colores** se anota la forma y el color de arriba y de abajo del llavero deluxe, o el color del flexirobot y de las bases de trofeos.
- **Qué placa conviene:** la app junta las piezas del mismo color, porque la impresora usa un color a la vez, y dice si conviene partir ahora o esperar. Considera el filamento puesto y el tiempo que queda de clase. También muestra el plan completo para dejarlo todo al final del día.
- **Seguimiento:** toca **Partir esta placa** al empezar y **Terminó** al sacarla. Si una pieza salió mal, tócala y vuelve a la cola. Cuando están todas, el premio aparece como listo para entregar.
- **Colores:** en **Ajustes > Impresión 3D** se marcan los filamentos que tienen. Parten Blanco, Rosado, Naranjo y Azul. Ahí también se elige qué premios se imprimen.
- Los tiempos son del laminador para la Bambu Lab P1S. La app no se conecta con la impresora.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.** Toca **Actualizar** en todos los dispositivos.

## Novedades de la versión 1.8.3

- **Orden de los premios:** con 20 sellos se gana el **Llavero deluxe** y con 30 el **Flexirobot**. Las cantidades siguen en 10, 20 y 30.
- Si ya cambiaste un premio en **Ajustes > Premios**, la app conserva tu versión: cambia ahí los nombres a mano.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.**

## Novedades de la versión 1.8.2

- **Sexo desde la lista:** en **Alumnos > Editar lista**, cada nombre tiene los botones **Hombre** y **Mujer**. Arriba se ve cuántos faltan. También se elige al agregar un nombre, o al pegar la lista poniendo el sexo al final de la línea: `Sofía, M` o `Diego, H`.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.**

## Novedades de la versión 1.8.1

- **Seguro para no mostrar nombres:** para salir del proyector hay que mantener apretado **Salir** por un segundo y medio, y se llega al Horario. El dispositivo que proyectó tapa las pantallas con nombres hasta que alguien toca **Sí, mostrar nombres**.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.**

## Novedades de la versión 1.8.0

- **Proyector:** muestra a la vez el tiempo que queda del bloque, según el horario de la app, y el avance del curso en las actividades del día. No aparece ningún nombre ni se comparan equipos.
- **Asistencia en Excel:** botón **Descargar Excel** en **Asistencia** y en **Ajustes > Respaldo**.
- **Ficha de cada estudiante:** premios (por ganar, ganados y entregados), sellos, maestrías, radar de habilidades, asistencia, equipos y un personaje en pixel art según el sexo que marquen.
- **Premios editables:** en **Ajustes > Premios** se cambian los nombres y las cantidades, y se agregan o quitan premios. Lo ya entregado se mantiene.

Para actualizar: sube los archivos a GitHub (paso 2). **Las reglas de Firestore no cambian.** Toca **Actualizar** en todos los dispositivos el mismo día: uno con la versión anterior no daña los datos, pero sigue mostrando la escala 10, 20 y 30.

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
- [ ] El modo Proyector se lee desde el fondo de la sala, muestra el tiempo restante y no tiene nombres.
- [ ] En el PC que proyecta, **Alumnos** muestra la portada antes que los nombres.
- [ ] Cambias la cantidad de un premio en un teléfono y cambia en otro. Quien ya lo recibió sigue como entregado.
- [ ] Descargas el Excel de asistencia en el PC y abre sin avisos.
- [ ] Hora y zona horaria automáticas en todos los teléfonos.
- [ ] Al terminar: **Ajustes > Borrar datos**. Pide la clave del camp, un respaldo y escribir BORRAR.

## Durante el camp

- Para sellar: misión, alumnos, **Sellar**. Si el mismo equipo hace otra misión, usa **Los mismos de recién**. Hay 10 segundos para deshacer. Después se corrige en **Alumnos** o en **Ajustes > Historial**.
- Al partir el día: **Asistencia > Pasar lista**. Con **Todos presentes** marcas a todo el curso y después corriges a quienes faltaron.
- **Asistencia > Equipos** arma los equipos del día y evita repetir compañeros de otros días. Elige cuántas personas van por equipo, distinto cada día si quieres.
- Si alguien llega tarde, márcalo presente: aparece en **Sin equipo** y lo mueves a uno, sin sortear de nuevo.
- **Horario:** con −5 y +5 alargas o acortas un bloque y se corre lo que sigue. Los bloques de tipo Misiones definen cuándo sale el aviso de rato sin sellos.
- Para proyectar en otra pestaña del navegador, abre https://robokoi-academy.github.io/sellos/#proyector (tiempo y avance) o https://robokoi-academy.github.io/sellos/#horario-proyector (solo horario).
- Los únicos equipos fijos son los del proyecto final, en **Proyecto**.
- No cierres sesión ni borres los datos de Chrome si hay cambios pendientes.
- Guarda un respaldo al cerrar cada día (**Ajustes > Respaldo**).
- Viernes: en **Proyecto** se marcan los componentes de cada equipo (Oro), y en **Alumnos > Premios por entregar** está lo pendiente.

## Proyector

- Se abre en **En vivo > Proyector**. Siempre muestra el día de hoy.
- Durante los bloques de tipo Misiones, las actividades ocupan casi toda la pantalla. En los demás bloques manda el reloj, junto al horario del día.
- Cada barra dice cuántos tienen esa misión, contando a los presentes. Si la lista del día no está completa, cuenta al curso entero.
- El viernes no hay misiones: muestra el reloj, el horario y, si ya marcaron componentes en **Proyecto**, cuántos proyectos los tienen.
- Para salir, mantén apretado **Salir** hasta que se llene la barra. Un toque corto no hace nada. Con teclado, Enter abre una confirmación.
- Al salir se llega al **Horario**, que no tiene nombres.
- Desde que se abre el proyector, ese dispositivo tapa todo lo que muestra nombres, en todas sus pestañas y aunque se recargue o se vuelva atrás. Cuando dejes de proyectar, toca **Sí, mostrar nombres**.
- Los demás teléfonos no cambian. Si alguien abre el proyector en su teléfono, también le aparece la portada.

## Ficha de cada estudiante

- Se abre desde **Alumnos** o tocando un nombre en **En vivo**. Es solo para ayudantes.
- Marca el sexo en la parte de arriba, o para todos juntos en **Alumnos > Editar lista**. Mientras esté sin definir, aparece un robot.
- En **Premios**, marca **Entregado** al dar uno. Queda quién lo entregó y cuándo.
- Radar: en Electrónica, Programación, Sensores y Motores cada componente suma 25% por Básica, Desafío, Plata y Oro, y se promedian los del día. Mini proyectos son los hechos de 16. Proyecto final suma 25% por cada componente marcado en su equipo.

## Premios

- El pasaporte impreso dice 10, 20 y 30 sellos. Si cambian la escala, avisen al curso.
- Un premio entregado nunca se borra al cambiar la escala, aunque la persona quede bajo el nuevo mínimo. Lo que falta por entregar sigue la escala nueva.
- Al quitar un premio que ya entregaron, la app avisa cuántas personas lo tienen. En su ficha se sigue viendo como premio retirado. Si lo agregas de nuevo con el mismo nombre, vuelve con sus entregas.
- **Borrar todos los sellos** deja en cero las entregas y el sexo, y mantiene la escala. **Terminar el camp** borra todo.

## Asistencia en Excel

- El archivo se llama `Asistencia Academia Robotica 2027.xlsx` y se crea en el mismo dispositivo, también sin señal.
- Trae a cada estudiante con sus cinco días, los días presente y el porcentaje, más el total de presentes por día. No incluye sexo, sellos ni premios.
- El porcentaje se calcula sobre los días en que esa persona tiene registro. Los días sin registro no cuentan como ausencia.
- Contiene nombres: no lo subas a GitHub.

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

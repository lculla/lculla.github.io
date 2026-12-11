# Juego — idea y definición

> Documento vivo para definir una experiencia web interactiva basada en los datos del proyecto. Las decisiones confirmadas se separan de las ideas propuestas y de las cuestiones pendientes.

## 1. Idea general

Una mascota de pixel art convierte en tiempo para jugar el tiempo que Lucía ahorra al abreviar en WhatsApp. Quien juega decide cómo gastarlo en actividades para cuidar y entretener a la mascota; cuando se agota, ve reunido todo lo que hizo.

La experiencia debe ser entretenida y, al mismo tiempo, ayudar a entender que pequeñas abreviaciones pueden acumular un ahorro.

**Nombre de trabajo visto en otra conversación:** LITTLE TIME. Pendiente de confirmar como título definitivo.

## 2. Objetivo de la experiencia

- Mostrar cuánto tiempo ahorra Lucía al escribir con abreviaciones: la primera partida utiliza una proyección anual de aproximadamente 89 minutos.
- Dejar que la persona decida en qué actividades gastar ese tiempo dentro del juego.
- Cuidar o acompañar a una mascota mediante acciones sencillas y animadas.
- Al final, reunir visualmente las acciones realizadas y hacer visible el uso del tiempo ahorrado.
- Ofrecer una experiencia amable, entretenida y sin respuestas correctas o incorrectas.

## 3. Público y formato

- **Público previsto:** gente joven.
- **Dispositivo principal:** ordenador.
- **Estética de referencia:** pixel art.
- **Formato:** comienza con unas pantallas de introducción; después, el juego principal transcurre en una misma pantalla.
- **Tono:** cercano, lúdico y curioso, siguiendo personalidad.md.

## 4. Recorrido del juego

### Inicio

1. La persona ve un botón **Start**.
2. Al pulsarlo, aparece una caja, un huevo u otro objeto por decidir.
3. El objeto se abre y aparece por primera vez la mascota.
4. Una introducción breve explica que el saldo es una proyección anual del ahorro de Lucía al abreviar. Texto propuesto en inglés:\n\n> **LITTLE TIME**\n>\n> **You've got time!**\n>\n> Based on the average of Lucía's analyzed conversations, her abbreviations are projected to save about 89 minutes over a year.\n>\n> **89 MINUTES**\n>\n> That's time you can spend doing something else. Let's see what you can do with it!\n>\n> **PRESS START**\n\nLa introducción evita atribuir al año las 29.386 abreviaciones, que corresponden al periodo completo analizado.

En otra conversación se exploró introducir el concepto mediante un chat ficticio entre dos personas que hablan de un juego nuevo y usan abreviaciones. También se propuso resaltar las abreviaciones y revelar su significado al pulsarlas. Es una propuesta para la introducción, no una decisión cerrada.

### Juego principal

1. Se muestra un contador o presupuesto de tiempo disponible.
2. La persona elige una actividad para la mascota.
3. La actividad consume una cantidad de ese tiempo.
4. La mascota realiza la actividad mediante una animación y obtiene algún premio, objeto o cambio visual.
5. La persona puede seguir eligiendo actividades mientras le quede tiempo.

La actividad no tiene aciertos ni fallos. El reto consiste en decidir cómo gastar el tiempo y cuidar o entretener a la mascota hasta agotarlo.

### Final

Cuando el tiempo llega a cero, se muestra una recopilación de las actividades realizadas. La forma visual del resumen y el mensaje final están pendientes de diseñar.

Se podrá volver a jugar, aunque la variabilidad entre partidas aún no está definida.

## 5. Tiempo disponible y relación con los datos

### Saldo de la primera partida

El juego utiliza **89 minutos** como presupuesto para las acciones de la mascota. El saldo representa una proyección del ahorro de escritura durante **un año**, no el ahorro medido durante un año concreto.

La proyección parte de una media diaria calculada sobre el periodo completo analizado:

- **62.975 caracteres ahorrados** en **1.286 días**.
- Velocidad de referencia: **200 caracteres por minuto**.
- Cálculo: 62.975 ÷ 1.286 × 365 ÷ 200 = **89,38 minutos al año**, aproximadamente **89,4 minutos**.
- Para simplificar la mecánica, se redondea a **89 minutos** (1 h 29 min).

La proyección supone que el promedio del periodo analizado se mantiene durante un año. No describe un año calendario observado.

**Cambio respecto al planteamiento anterior:** una versión inicial del juego utilizaba 88 minutos como cantidad de diseño sin relación documentada con los datos. Ese valor queda sustituido por los 89 minutos de la proyección anual.

### Recurso del juego

El tiempo funciona como presupuesto: cada actividad tiene un coste que se resta del saldo inicial. La persona puede elegir libremente cómo combinar las acciones. La suma de los ocho costes iniciales es **89 minutos**.

Los costes son decisiones de diseño para la partida; no equivalen a la duración real de esas actividades ni forman parte del cálculo estadístico del ahorro.

## 6. Actividades y recompensas

La primera versión contempla **ocho acciones cotidianas**, con una duración breve para poder combinarlas dentro del presupuesto de 89 minutos:

| Acción | Coste en el juego |
| --- | ---: |
| Escuchar música | 10 min |
| Echarse una siesta | 15 min |
| Preparar un snack | 12 min |
| Dar un paseo | 20 min |
| Bailar | 10 min |
| Leer un libro | 8 min |
| Llamar a una amiga | 9 min |
| Regar las plantas | 5 min |
| **Total** | **89 min** |

El personaje puede elegir libremente cómo gastar sus minutos. Estos tiempos son costes de juego, no duraciones medidas o recomendaciones para realizar las actividades en la vida real.

Cada acción debe especificar:

| Elemento | Definición |
| --- | --- |
| Nombre y acción | Qué hace la mascota |
| Animación | Qué ocurre en pantalla |
| Premio o cambio | Qué aparece, se consigue o cambia después |

La presentación visual de las actividades, sus animaciones y las recompensas siguen abiertas a diseño.

## 7. Mascota y espacio

- **Mascota:** puede ser un personaje, un animalito o una forma abstracta. El diseño concreto sigue abierto.
- **Aparición inicial:** sale de una caja, un huevo u otro objeto al comenzar.
- **Espacio de juego:** pendiente de definir (por ejemplo, una habitación, un jardín o un escenario que evoluciona).
- **Premios y cambios visuales:** se quiere que las actividades dejen una huella visible, pero falta especificar cuáles y si se conservan en la partida.
- **Estilo:** pixel art.

## 8. Datos disponibles y rigor

El proyecto analiza los mensajes escritos por Lucía en tres conversaciones: Natiss, Raúl y el grupo «Les calamardes». El periodo analizado comprende **1.286 días**.

Cifras de trabajo utilizadas para la proyección del juego:

- **99.443 mensajes** atribuidos a Lucía en el resumen global.
- **13 abreviaciones** en el inventario.
- **29.386 usos** según el desglose del inventario preliminar. Esta cifra corresponde al periodo completo analizado, no a un año.
- **62.975 caracteres ahorrados**, contando también los espacios de las expresiones desarrolladas.
- **59.678 letras ahorradas**, si se excluyen esos espacios.
- Velocidad de referencia: **200 caracteres por minuto**.

La equivalencia de **89,4 minutos por año** se calcula proyectando el ahorro medio diario del periodo de 1.286 días a 365 días. Se redondea a 89 minutos para la partida.

**Revisión pendiente:** en otra parte del contexto aparece un total de **29.466 usos**, 80 más que la suma del inventario preliminar (29.386). También se deben revisar formas ambiguas como «xq» y «x». Hasta cotejar esas cifras y el método, el resultado se presentará como una estimación de trabajo, no como una medición exacta.

## 9. Datos de Lucía y posible modo para otras personas

La primera versión puede utilizar los datos de Lucía, sin pedir información a quien juega. Así cualquier persona puede probar la experiencia de inmediato y el juego puede explicar que el tiempo representa el ahorro de Lucía.

Como posible ampliación, se podría permitir que cada persona pegue o cargue una exportación de su propio chat y calcular el resultado en el navegador. Para que sea comprensible y respetuoso con la privacidad, esa opción requeriría:

- Procesar el archivo localmente en el dispositivo, sin subir la conversación a un servidor.
- Identificar solo los mensajes escritos por la persona usuaria.
- Explicar qué datos se analizan y permitir borrarlos al terminar.
- Avisar que el resultado es una estimación y depende de las abreviaciones reconocidas.

Este modo es una idea futura, no parte confirmada de la primera versión. Una opción más sencilla sería dejar que la persona introduzca o pegue solo sus propios textos, en lugar de importar una conversación completa.

## 10. Primera versión

**Elementos indicados como imprescindibles en la primera pantalla:**

- La mascota o personaje.
- El botón **Start**.

**Para que la partida pueda jugarse también habrá que definir e incluir:**

- La breve introducción.
- El saldo inicial de 89 minutos y su explicación como proyección anual.
- Las ocho actividades o la selección inicial que se acuerde.
- El coste y la animación de cada actividad.
- El estado final y la recopilación de acciones.

La prioridad y el alcance exacto de esta primera versión todavía deben cerrarse.

## 11. Contenido y privacidad

En la introducción se ha explorado una conversación ficticia que explique el concepto con naturalidad y que pueda incluir abreviaciones del análisis. No se ha confirmado que se vayan a mostrar fragmentos literales de chats personales.

Antes de incluir mensajes reales, habrá que acordar qué se puede mostrar y cómo anonimizarlo. La experiencia no debe atribuir a Lucía mensajes escritos por otras personas.

## 12. Decisiones pendientes

- Confirmar si el título será **LITTLE TIME**.
- Elegir el aspecto de la mascota y el objeto del que aparece.
- Definir el escenario donde transcurre la partida.
- Escribir el texto introductorio y decidir si incluirá el chat ficticio interactivo.
- Mantener visible que los 89 minutos representan una proyección anual, no un año observado.
- Definir las ocho actividades, sus costes, animaciones y recompensas.
- Decidir cómo se comportan las actividades cuando queda menos tiempo que su coste.
- Diseñar el resumen final y qué muestra además de la lista de acciones.
- Decidir qué aporta una segunda partida y cómo dar variedad.
- Confirmar si se usarán solo los datos de Lucía o si se explorará más adelante un modo para datos propios.
- Resolver la diferencia de 80 usos entre el inventario (29.386) y el total contextual alternativo (29.466), y validar el método antes de presentar la equivalencia como exacta.

## 13. Criterios para considerar la idea lista para programar

Antes de programar, el documento debe dejar claro:

- El recorrido desde **Start** hasta el resumen final.
- Cómo funciona el saldo de tiempo y cómo se relaciona con los datos.
- La lista de actividades, sus costes y sus respuestas visuales.
- El aspecto y el espacio de la mascota, aunque sea mediante una referencia inicial.
- Qué se considera imprescindible para la primera versión.
- Qué datos y mensajes se mostrarán, con qué nivel de privacidad y qué grado de certeza.

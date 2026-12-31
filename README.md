# Lectio Divina

Acompañante para la oración nocturna en cinco pasos: Lectio, Meditatio, Oratio, Contemplatio y Actio. Es una PWA hecha con Next.js, React y Tailwind. Funciona sin servidor: todo ocurre en el dispositivo.

## Uso

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Desarrollo en http://localhost:3000 (sin modo sin conexión) |
| `npm run build` | Genera el sitio estático en `out/`, con su service worker |
| `npm run preview` | Sirve `out/` en http://localhost:4830 |
| `npm test` | Pruebas del temporizador, los minutos, los enlaces, las rutas y la copia de seguridad |
| `npm run lint` / `npm run typecheck` | Revisión de código y tipos |
| `npm run icons` | Vuelve a dibujar los íconos |

## Estructura

```
src/
  app/                 Página, metadatos, manifest y estilos globales
  components/
    lectio-app.tsx     Cambia entre inicio, sesión, cierre, cuaderno y rutas
    ui/                Botones y panel inferior reutilizables
  features/
    setup/             Inicio: lectura de hoy, intención y duración
    session/           Pasos, temporizador, controles y cierre
    audio/             Sonidos sintetizados, campana y playlists
    journal/           Cuaderno espiritual
    routes/            Rutas de lectura: biblioteca, buscador, avance, editor y link/QR
    appearance/        Panel Aa: tamaño, interlineado y temas
    profile/           Nombre y edad, opcionales
    install/           Aviso y pasos para instalar la app
    watch/             Versión para pantallas de reloj
    welcome/           Bienvenida, ruta recomendada y fuentes del método
    backup/            Exportar e importar en JSON
  lib/                 localStorage, Wake Lock y formatos
scripts/               Service worker e íconos
tests/                 Pruebas de la lógica pura
```

## Rutas de lectura

La biblioteca está en `src/features/routes/library.json`. Cada ruta tiene `id`, `name`, `description`, `moment` (`night`, `morning` o `any`) y `days`; cada día, `title`, `passage` y `question` (la pregunta para Meditatio, que puede quedar vacía). No cambies el `id` de una ruta publicada: con él se guarda el avance.

Las citas de «Arrepentimiento y perdón», «Sanación» y «Ayuda en la dificultad» salen de las lecturas que el Leccionario católico propone para la remisión de los pecados y la reconciliación, para los enfermos y para cualquier necesidad ([misas rituales](https://catholic-resources.org/Lectionary/2002USL-Masses-Rituals.htm), [misas por diversas necesidades](https://catholic-resources.org/Lectionary/2002USL-Masses-Various.htm)). Algunas están abreviadas; los títulos y las preguntas son propios.

En cada ruta se puede cambiar el orden de las lecturas pendientes. De las rutas de la biblioteca se guarda solo el orden (`order`); una ruta reordenada se comparte completa.

El avance se marca al terminar Actio y no depende de la fecha. Las rutas propias, el avance y el cuaderno se exportan e importan en un solo JSON. Importar solo suma: nunca borra ni reemplaza lo que hay en el dispositivo.

### Compartir

Una ruta propia viaja comprimida dentro del link, después de `#ruta=`; esa parte no llega a ningún servidor. Las de la biblioteca viajan solo con su `id`. El QR aparece hasta los 1200 caracteres de link; con más, se comparte solo el link. No incluye el avance, el cuaderno ni el perfil.

## Bienvenida

Sale una sola vez, al abrir la app en un dispositivo sin datos, y se puede omitir. Se vuelve a ver desde Tu perfil. Las respuestas, la ruta y los minutos que recomienda cada una están en `src/features/welcome/welcome-model.ts`; las fuentes, en `sources.tsx`. La guía breve de cada paso (`plain` y `short`) está en `src/features/session/steps.ts`.

## Reloj

En una pantalla de reloj, la misma dirección muestra solo los cinco pasos, el temporizador y el sonido. Para verla en otro dispositivo, abre la página con `#reloj` al final. El Apple Watch no trae Safari: hace falta una app con navegador, y de ella depende que haya sonido y que siga con la muñeca abajo. No usa rutas ni guarda en el cuaderno.

## Preguntas de cada paso

Las variantes están en `src/features/session/questions.ts`. Al iniciar se sortea una por paso, sin repetir las de la oración anterior.

## Playlists

Las sugeridas están en `src/features/audio/playlists.ts`. Son de terceros: si una desaparece o cambia, basta con reemplazar su `path`.

## Temas

Los colores están en `src/app/globals.css`, nombrados por su función (`ground`, `ink`, `accent`...). Si cambias un fondo, cámbialo también en `src/features/appearance/appearance-model.ts`, que lo usa para la barra de estado.

## Publicar

Importa el repositorio en Vercel (ya trae su `vercel.json`) o copia `out/` a cualquier alojamiento con **HTTPS**, en la raíz del dominio. Sin HTTPS, iOS no permite Wake Lock ni el modo sin conexión.

En el iPhone o iPad: Safari, Compartir, Agregar a inicio.

## Límites de iOS

- **Pantalla encendida:** requiere iOS 16.4 en Safari y 18.4 con la app en la pantalla de inicio.
- **Vibración:** Safari no la ofrece a las páginas web. En iPhone el cambio de paso se marca con la campana.
- **Spotify y Apple Music:** la música suena en su propia app, con la cuenta de cada persona. Lectio convive con ella, pero no puede pausarla ni cambiar su volumen.
- **Modo silencio del iPhone:** los sonidos de ambiente suenan igual. En modo Música, la campana puede no oírse con el teléfono en silencio.
- **Links compartidos:** iOS los abre en Safari, no en la app instalada. Para llevar la ruta a la app, se copia el link y se pega en Rutas de lectura, «Agregar desde un link».
- **Cuaderno y rutas:** se guardan solo en ese dispositivo, y Safari y la app instalada tienen datos separados. Safari puede borrar los datos de sitios que no se visitan en 7 días; la app instalada no tiene ese límite.

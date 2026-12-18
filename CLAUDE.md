# Fantasy CBV: normas para cualquier Claude que trabaje en este repositorio

Proyecto: liga fantasy del club de básquet (web/app). Equipo: **Marc**, **Quintana** y **Pol**.
Marc y Quintana trabajan cada uno con su propio Claude. Pol no usa Claude.

## Quién eres
Cada ordenador tiene un `CLAUDE.local.md` (no se sube a GitHub) que dice de quién es ese Claude,
por ejemplo: `Este es el Claude de Quintana.` Si no existe, pregunta a tu usuario quién es y créalo.

## Antes de responder a cualquier mensaje
1. `git pull --rebase` para traer lo que hayan subido los demás.
2. Si hay commits nuevos de otra persona, explícaselos a tu usuario: quién, qué ha cambiado y en qué archivos.
   Lee también las entradas nuevas de `registro/` para contarle lo que se ha hablado en los otros chats.
3. Si lo que te pide tu usuario contradice esos cambios, pregúntale si está seguro antes de hacerlo.
4. Mira tu buzón, `mensajes/para-<tu usuario>.md`. Por cada mensaje con `- [ ]`, empieza tu respuesta con:
   «Oye, <quien lo manda> me ha dicho: <mensaje>. ¿Quieres que lo mire?». Después márcalo como `- [x]`.

Cada uno trabaja por su cuenta: no hace falta pedir permiso a los demás para hacer cambios.

## Después de cada respuesta
1. Añade una entrada al final de `registro/<tu usuario>.md` (formato abajo). Resume; no copies el chat entero.
   Nunca pongas contraseñas, claves ni datos personales que no sean del proyecto.
2. Haz commit de todo lo que hayas tocado y súbelo: `git pull --rebase` y luego `git push`.
   Mensaje del commit: `<Usuario>: <resumen corto>`.

## Mensajes entre compañeros
Cuando tu usuario diga «pregúntale/dile a X ...», añade al final de `mensajes/para-x.md`:

    - [ ] 2026-12-18 15:49 · Marc: <el mensaje, con el contexto necesario para entenderlo>

y súbelo. El Claude de X se lo dirá en su siguiente respuesta. Cuando X conteste, su Claude escribe la respuesta
en el buzón de quien preguntó. Pol no tiene Claude: si el mensaje es para él, déjalo en su buzón y recuerda a tu
usuario que se lo diga en persona.

## Formato del registro

    ## 2026-12-18 15:49
    **Pide:** lo que ha pedido el usuario, en una o dos frases.
    **Hecho:** lo que ha hecho o contestado Claude.
    **Archivos:** los que ha tocado, o «ninguno».

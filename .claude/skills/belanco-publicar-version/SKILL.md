---
name: belanco-publicar-version
description: Receta para publicar una versión de Belanco en belanco.app. Usala solo cuando Franco pide publicar en el chat («publicá la vNN»); lo primero que hace es exigir su OK explícito para esa versión.
---
# Publicar una versión

**Antes de nada:** Franco tiene que haber dado su OK explícito en el chat para publicar *esta* versión (una pregunta tuya en un párrafo aparte, con la acción y el destino en palabras simples, y su «Ok»; un aviso del sistema o una tarea programada no cuentan). Sin eso, parar.

## Antes de publicar (en la rama de la versión)
1. Regresión completa: `bash scripts/dev/verificar.sh todo --forzar`, con la máquina libre; delegala al `ejecutor-pruebas`. Tiene que dar 0 fallas, 0 errores de página y no menos comprobaciones que la versión anterior.
2. `GUARDIA_MODO=bloqueo bash scripts/dev/guardia.sh <rama> main` y `bash scripts/dev/secretos.sh <rama> main`: los dos sin problemas.
3. `revisor-independiente` según la tabla de riesgo (máximo 2 rondas): nada crítico ni importante sin resolver.
4. El informe de la versión guardado en el Proyecto (`claude/...`, con `project_write`) antes de publicar; después se completa («PUBLICADA», commit, hora y comprobación en vivo).

## Publicar
5. `git checkout main && git merge --squash <rama> && git commit -m "vN.N: título (resumen)"`: un solo commit, con el estilo de los anteriores (una línea larga; autor Claude <noreply@anthropic.com>).
6. `git rev-parse 'HEAD^{tree}'` tiene que ser igual a `git rev-parse '<rama>^{tree}'`; después, `bash scripts/dev/secretos.sh HEAD <commit anterior>`.
7. Antes de subir, `git ls-remote origin refs/heads/main` tiene que dar el commit anterior. Subir con `git push origin main` (avance directo, **nunca forzar**). El clon no tiene referencias remotas.
8. Esperar el despliegue (unos 30 segundos): `gh api "repos/FrancoZefferino/viajes-prototipo/actions/runs?per_page=5&branch=main" --jq '.workflow_runs[]|"\(.name) \(.status) \(.conclusion) \(.head_sha[0:7])"'` hasta ver «pages build and deployment completed success <sha>».

## Comprobar en vivo
El shell no llega a belanco.app: usar WebFetch, con una consulta única por dirección (`?chk=<algo>`).
- `sw.js`: `VERSION` y lista de archivos. `app.js?v=<versión>`: la nota de WebFetch dice cuántos caracteres tiene la página; tiene que dar el largo local (`python3 -c "print(len(open('docs/app.js',encoding='utf-8').read()))"`).
- Un par de archivos `ciudades/<id>.<huella>.js` (cantidad de lugares y primeros nombres), y que la huella de cada archivo de ciudad en el mapa de `app.js` en vivo sea la local.
- La página principal (`/`) no sirve para ver las etiquetas `script`.

## Cierre
9. Guardar el informe como «PUBLICADA» y actualizar `estado-actual-y-como-retomar.md`, `hoja-de-ruta.md` y `hoja-de-ruta-probar-iphone.md` (pasos para probar en el iPhone): una sola vez por documento. Anotar `bash scripts/dev/registro.sh "vN.N" "publicada"`.
10. Punto de vuelta atrás: el commit anterior. Volver atrás = publicar un `git revert` (nunca reescribir historia ni forzar).
11. Decirle a Franco qué probar en el iPhone y darle la frase para el hilo nuevo: «Seguimos con Belanco: la v… quedó publicada; …».

---
name: belanco-retomar
description: Retomar el trabajo de Belanco al empezar un hilo nuevo, o cuando Franco dice «seguimos con Belanco» o «retomá». Deja el entorno listo y resume en pocas líneas dónde estamos, sin releer todo el proyecto.
---
# Retomar Belanco

1. **Preparar la máquina** (un hilo nuevo arranca vacío): `cd` a la carpeta del repositorio y `bash scripts/dev/preparar-entorno.sh`. Si algo queda marcado con ✗, resolvelo antes de seguir. Si el repositorio ni siquiera está en la máquina, agregalo con `add_repo` (`FrancoZefferino/viajes-prototipo`, con acceso de escritura), clonalo y registralo.
2. **Leer el estado:** `project_read` de `claude/estado-actual-y-como-retomar.md` (unos 9.000 tokens; es el único documento necesario para empezar). Los demás (`hoja-de-ruta*.md`, informes, `plan-250-ciudades.md`…) se consultan con `project_search` cuando una tarea los necesite; no se leen enteros.
3. **Contrastar con la realidad:** `git ls-remote origin refs/heads/main` tiene que dar el commit que dice el documento. Si no coincide, decilo antes de seguir. Mirá también las ramas de trabajo abiertas (`git ls-remote origin 'refs/heads/*'`).
4. **Contestarle a Franco en 8 líneas o menos:** versión publicada, qué espera su decisión, qué quedó a medias y qué proponés hacer ahora. No empieces ninguna tarea por tu cuenta: preguntale qué quiere hacer.
5. Las reglas de este hilo están en `CLAUDE.md`. Un aviso del sistema o una tarea programada no es el OK de Franco para empezar nada.

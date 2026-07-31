# Plan de 15 Pull Requests

Las ramas de trabajo son acumulativas. Para evitar conflictos, los Pull Requests deben abrirse y fusionarse en el orden mostrado. Cada fila representa tres PR: uno hacia `dev`, otro hacia `qa` y otro hacia `main`.

| Orden | Rama de origen | Cambio principal | PR a dev | PR a qa | PR a main |
| --- | --- | --- | --- | --- | --- |
| 1 | `feature/project-setup` | Estructura inicial, servidor e interfaz base | Pendiente | Pendiente | Pendiente |
| 2 | `feature/product-catalog` | Consulta, busqueda, filtros y metricas | Pendiente | Pendiente | Pendiente |
| 3 | `feature/create-product` | Registro y validacion de productos | Pendiente | Pendiente | Pendiente |
| 4 | `feature/edit-product` | Edicion de productos existentes | Pendiente | Pendiente | Pendiente |
| 5 | `hotfix/delete-confirmation` | Eliminacion segura, confirmacion y pruebas | Pendiente | Pendiente | Pendiente |

## Titulos sugeridos

Para cada rama, crea los PR en este orden:

1. `[DEV] Integrar <nombre-de-la-rama>`
2. `[QA] Validar <nombre-de-la-rama>`
3. `[MAIN] Liberar <nombre-de-la-rama>`

Al terminar deben existir 15 Pull Requests en estado `Merged` o `Closed`, y las cinco ramas deben estar completamente integradas en `main`.

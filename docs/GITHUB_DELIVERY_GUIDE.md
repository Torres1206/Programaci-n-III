# Guia de entrega en GitHub

## 1. Publicar todas las ramas

Despues de crear un repositorio publico y vacio en GitHub, agrega su URL como remoto y publica las ramas:

```bash
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
git push -u origin dev
git push -u origin qa
git push -u origin feature/project-setup
git push -u origin feature/product-catalog
git push -u origin feature/create-product
git push -u origin feature/edit-product
git push -u origin hotfix/delete-confirmation
```

## 2. Crear los 15 Pull Requests

Trabaja una rama de origen a la vez. Para cada rama, abre y fusiona tres Pull Requests: primero hacia `dev`, luego hacia `qa` y por ultimo hacia `main`.

| Grupo | Rama de origen | Bases, en este orden |
| --- | --- | --- |
| 1 | `feature/project-setup` | `dev`, `qa`, `main` |
| 2 | `feature/product-catalog` | `dev`, `qa`, `main` |
| 3 | `feature/create-product` | `dev`, `qa`, `main` |
| 4 | `feature/edit-product` | `dev`, `qa`, `main` |
| 5 | `hotfix/delete-confirmation` | `dev`, `qa`, `main` |

Usa la opcion **Create a merge commit**. No elimines las ramas hasta terminar los 15 PR. Al final, confirma que `main`, `qa` y `dev` contienen el CRUD completo.

## 3. Revision final

- El repositorio debe aparecer como `Public`.
- La pestana Pull requests debe mostrar al menos 15 PR en estado `Merged` o `Closed`.
- La rama predeterminada debe ser `main`.
- El archivo PDF se sube a la plataforma, no al repositorio.
- En `Texto en linea` se coloca solamente el enlace del repositorio.
- No realices commits despues de la fecha de cierre.


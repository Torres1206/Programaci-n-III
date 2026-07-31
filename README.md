# Inventario Flow

Aplicacion web CRUD para administrar productos, desarrollada como proyecto individual de Programacion III. Incluye persistencia en un archivo JSON, API REST, validaciones en servidor y cliente, busqueda, filtros, metricas y una interfaz responsive.

## Funciones principales

- Consultar y buscar productos por nombre o categoria.
- Filtrar el catalogo por categoria.
- Registrar productos con validacion de datos.
- Editar nombre, categoria, precio y stock.
- Eliminar mediante un cuadro de confirmacion.
- Calcular productos registrados, unidades y valor total del inventario.
- Persistir los cambios en `data/products.json`.
- Ejecutar pruebas automaticas del ciclo CRUD.

## Tecnologias

- Node.js 20 o superior.
- Express 5.
- HTML, CSS y JavaScript sin frameworks en el frontend.
- Modulo nativo `node:test` para pruebas.

## Ejecucion local

```bash
npm install
npm start
```

Abre `http://localhost:3000` en el navegador.

## Pruebas

```bash
npm test
```

Las pruebas utilizan un archivo temporal, por lo que no modifican los productos de demostracion.

## API REST

| Metodo | Ruta | Operacion |
| --- | --- | --- |
| `GET` | `/api/products` | Listar productos |
| `GET` | `/api/products/:id` | Consultar un producto |
| `POST` | `/api/products` | Crear un producto |
| `PUT` | `/api/products/:id` | Actualizar un producto |
| `DELETE` | `/api/products/:id` | Eliminar un producto |

## Git Flow aplicado

Ramas de integracion:

- `main`: entrega final y estable.
- `dev`: integracion del trabajo de desarrollo.
- `qa`: validacion funcional antes de la liberacion.

Ramas de trabajo, en orden:

1. `feature/project-setup`
2. `feature/product-catalog`
3. `feature/create-product`
4. `feature/edit-product`
5. `hotfix/delete-confirmation`

Cada rama genera un Pull Request hacia `dev`, otro hacia `qa` y otro hacia `main`, para un total de 15. Consulta [la guia de entrega](docs/GITHUB_DELIVERY_GUIDE.md) antes de crear los PR.

## Autor

Jose Torres - Proyecto individual, Programacion III.

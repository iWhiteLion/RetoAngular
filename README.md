# Reto Angular – Productos Financieros

Aplicación para administrar los productos financieros del banco: listado, búsqueda, creación, edición y eliminación.
Resuelve el ejercicio técnico para el perfil **Senior** (funcionalidades F1 a F6).

## Stack

- **Angular 21**: componentes standalone, signals, control flow (`@if`/`@for`) y detección de cambios **zoneless**
- **TypeScript 5.9** en modo `strict`
- **Jest 30** + `jest-preset-angular` para las pruebas unitarias
- **CSS propio**, sin frameworks de estilos ni de componentes

## Cómo ejecutarlo

Requisitos: Node.js 20.19 o superior.

1. Levanta el backend provisto para el reto (`repo-interview`). Queda en `http://localhost:3002/bp`:

   ```bash
   cd repo-interview
   npm install
   npm run start:dev
   ```

2. En otra terminal, levanta la aplicación en `http://localhost:4200`:

   ```bash
   npm install
   npm start
   ```

El backend no tiene CORS habilitado. Por eso, en desarrollo `ng serve` usa `proxy.conf.json` para redirigir las
llamadas a `/bp` hacia `http://localhost:3002`, sin tocar el backend. Si cambia la URL del backend, se actualiza el
`target` del proxy; si cambia la ruta base, `apiUrl` en `src/environments/environment.ts`.

### Contrato del backend

| Acción | Petición | Respuesta |
|---|---|---|
| Listar | `GET /bp/products` | `{ data: Product[] }` |
| Verificar ID | `GET /bp/products/verification/:id` | `true` / `false` |
| Crear | `POST /bp/products` | `{ message, data }` · `400` si el ID está duplicado o los datos son inválidos |
| Editar | `PUT /bp/products/:id` | `{ message, data }` · `404` si no existe |
| Eliminar | `DELETE /bp/products/:id` | `{ message }` · `404` si no existe |

> El backend exige al menos 6 caracteres en `name`; el enunciado pide 5. El formulario sigue el enunciado, y si
> el backend rechaza el nombre, la app muestra el error.

## Pruebas

```bash
npm test               # ejecuta las pruebas
npm run test:coverage  # pruebas + reporte de cobertura (coverage/index.html)
```

`jest.config.js` exige un mínimo de 70 % de cobertura. Hoy está en **100 %** de sentencias, ramas, funciones y líneas.

## Funcionalidades

| # | Funcionalidad | Implementación |
|---|---|---|
| F1 | Listado de productos | `ProductListPage` + `ProductTableComponent` (diseño D1) |
| F2 | Búsqueda | Filtro por id, nombre o descripción (regla del dominio `filterProducts`) |
| F3 | Cantidad de registros | Selector 5/10/20 y contador "N Resultados" |
| F4 | Agregar producto | `ProductFormComponent` con validaciones síncronas y asíncronas (D2) |
| F5 | Editar producto | Menú contextual (D3) → mismo formulario con el ID deshabilitado |
| F6 | Eliminar producto | Opción del menú → modal de confirmación sobre `<dialog>` (D4) |

Extras: skeleton durante la carga, diseño responsive, mensajes de error y éxito (toasts), estado de error con
"Reintentar", rutas con carga diferida y avatar con iniciales cuando el logo no carga.

### Validaciones del formulario

| Campo | Regla |
|---|---|
| ID | Requerido, de 3 a 10 caracteres, y que no exista (`GET /bp/products/verification/:id`, con debounce) |
| Nombre | Requerido, de 5 a 100 caracteres |
| Descripción | Requerido, de 10 a 200 caracteres |
| Logo | Requerido |
| Fecha de liberación | Requerida, igual o posterior a hoy |
| Fecha de revisión | Se calcula sola: exactamente un año después de la liberación (29/02 → 28/02) |

## Arquitectura

El proyecto sigue **arquitectura limpia** con cuatro capas. Las dependencias siempre apuntan hacia el dominio:

```
presentation ──► application ──► domain ◄── infrastructure
```

```
src/app
├── domain/                  # Negocio puro: sin Angular ni HTTP
│   ├── models/              # Entidad Product
│   ├── rules/               # Reglas: longitudes, fechas, revisión = liberación + 1 año, búsqueda
│   ├── errors/              # Errores del dominio (no encontrado, ID duplicado, datos inválidos…)
│   ├── repositories/        # Puerto ProductRepository (clase abstracta)
│   └── utils/               # Fechas YYYY-MM-DD sin zona horaria
├── application/             # Casos de uso: llevan los datos entre el repositorio y la UI
│   └── use-cases/           # GetProducts, VerifyProductId, CreateProduct, UpdateProduct, DeleteProduct
├── infrastructure/          # Conexión con el backend
│   ├── http/                # ProductHttpRepository, DTOs, mappers y errores HTTP → errores del dominio
│   └── infrastructure.providers.ts
├── presentation/            # Todo lo de Angular
│   ├── app.component.*, app.routes.ts
│   ├── shared/              # header, toasts, modal, form-field, pipe de fechas, mensajes de error
│   └── products/
│       ├── state/           # ProductStore: estado de la vista con signals
│       ├── validators/      # Reglas del dominio adaptadas a Angular Forms
│       ├── components/      # Presentacionales: tabla, formulario, menú, avatar, skeleton
│       ├── pages/           # Contenedores: listado y formulario (crear/editar)
│       └── products.routes.ts
├── app.config.ts            # Raíz de composición: conecta las capas
└── architecture.spec.ts     # Prueba que falla si una capa importa lo que no debe
```

| Capa | Puede depender de | Angular |
|---|---|---|
| domain | nada (solo RxJS para el tipo `Observable`) | No |
| application | domain | No |
| infrastructure | domain | Solo `HttpClient` y DI |
| presentation | application y domain, **nunca** infrastructure | Sí |

Decisiones principales:

- **Inversión de dependencias.** El dominio define el puerto `ProductRepository`; la infraestructura lo
  implementa con `ProductHttpRepository` y `app.config.ts` los conecta. Cambiar de backend solo toca la
  infraestructura.
- **Casos de uso sin framework.** Son clases TypeScript que reciben el repositorio por constructor. Crear y
  editar validan las reglas del dominio antes de llamar al backend.
- **Errores del dominio.** La infraestructura traduce los códigos HTTP a errores como `ProductNotFoundError`
  o `DuplicateProductIdError`, y la presentación los convierte en mensajes. Ningún `HttpErrorResponse` sale
  de la infraestructura.
- **Una sola fuente para las reglas.** Los validadores del formulario y los casos de uso usan las mismas
  funciones de `domain/rules`.
- **Regla de dependencias verificada.** `architecture.spec.ts` revisa los imports de cada capa en cada
  ejecución de las pruebas.
- **Contenedores y presentacionales.** Las páginas coordinan store, router y notificaciones. Los componentes
  solo reciben `input()` y emiten `output()`, así que se prueban de forma aislada.
- **Signals y zoneless.** Todo el estado de la UI usa signals y `OnPush`, por eso no hace falta zone.js.
- **Fechas como texto `YYYY-MM-DD`.** Así se evita que `new Date('2026-12-14')` se interprete en UTC y caiga
  en el día anterior en zonas como Ecuador (UTC-5).
- **Accesibilidad.** Etiquetas asociadas a cada campo, `role="alert"` en los errores, un menú con roles ARIA
  y un `<dialog>` nativo, que maneja el foco y la tecla Escape.

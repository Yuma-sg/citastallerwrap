# Carflow — Control de citas y cotizador de wraps

Aplicación web para talleres de wrap automotriz (como Carflow) para llevar el control de citas de
vehículos nuevos y armar cotizaciones automáticamente cuando el trabajo no corresponde a un paquete
fijo.

## Qué incluye

- **Dashboard** con KPIs: citas totales, citas de hoy, pendientes por confirmar, cotizaciones en
  borrador e ingreso en cotizaciones aprobadas.
- **Nueva cita**: captura datos del cliente y del vehículo, y lo que busca (tipo de trabajo,
  cobertura total o por zonas, material/calidad, acabado, extras, referencias). La cotización se
  calcula **en vivo** mientras se llena el formulario.
- **Cotizador automático**: si no hay un paquete fijo, arma el precio a partir de:
  - m² estimados según el tamaño del vehículo (compacto, sedán, SUV/pickup, van).
  - precio por m² del material elegido (vinil estándar, premium, cambio de color, perforado, PPF).
  - precio por zona para coberturas parciales (cofre, techo, cajuela, puertas, espejos, defensas,
    faldones, franjas), ajustado según el material.
  - extras (diseño personalizado, desmontaje de molduras, pulido previo, urgencia, garantía
    extendida).
- **Detalle de cita**: desglose de la cotización editable línea por línea (cantidad/precio), se
  pueden agregar o quitar conceptos manualmente, y cambiar el estatus de la cita y de la
  cotización.
- **Tarifario**: el propio taller puede ajustar los precios base (materiales, superficies, zonas,
  extras) sin tocar código — los cambios aplican a las siguientes cotizaciones.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma ORM 7 + SQLite (`@prisma/adapter-better-sqlite3`) — base de datos en un solo archivo,
  fácil de respaldar y mover.
- Server Actions para todas las mutaciones (crear cita, editar cotización, cambiar estatus, editar
  tarifario).

## Cómo correrlo

```bash
npm install
npx prisma migrate dev   # crea prisma/dev.db con el esquema
npm run db:seed          # carga el tarifario inicial (materiales, superficies, zonas, extras)
npm run dev              # http://localhost:3000
```

## Estructura relevante

- `prisma/schema.prisma` — modelo de datos (clientes, vehículos, citas, cotizaciones, tarifario).
- `prisma/seed.ts` — precios base de arranque (editables después desde `/tarifario`).
- `src/lib/quote.ts` — lógica del cotizador (pura, sin dependencias de base de datos).
- `src/lib/actions.ts` — Server Actions (crear cita+cotización, editar líneas, cambiar estatus,
  editar tarifario).
- `src/app/` — páginas: `/` (dashboard), `/citas`, `/citas/nueva`, `/citas/[id]`, `/tarifario`.

## Notas

- Los precios del seed son de referencia (MXN) y deben ajustarse desde `/tarifario` a los precios
  reales del taller antes de usarse en producción.
- La base de datos es un archivo SQLite local (`dev.db`, ignorado por git). Para un uso real con
  varios usuarios simultáneos conviene migrar a Postgres (Prisma lo soporta cambiando el
  `datasource` y el adapter), pero para validar el producto con el taller esto corre sin
  infraestructura adicional.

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
- Prisma ORM 7 + PostgreSQL (`@prisma/adapter-pg`) — funciona con cualquier proveedor de Postgres
  (Vercel Postgres, Neon, Supabase, Railway, Prisma Postgres, etc.).
- Server Actions para todas las mutaciones (crear cita, editar cotización, cambiar estatus, editar
  tarifario).

## Cómo correrlo

1. Ten una base de datos Postgres a la mano (local o en la nube) y pon su connection string en
   `.env` como `DATABASE_URL`.

```bash
npm install
npx prisma migrate dev   # crea el esquema en la base de datos
npm run db:seed          # carga el tarifario inicial (materiales, superficies, zonas, extras)
npm run dev              # http://localhost:3000
```

## Publicarlo en vivo (deploy)

La app es un Next.js estándar con Prisma/Postgres, así que corre en cualquier hosting que soporte
Next.js (Vercel, Prisma Compute, Railway, etc.). Pasos generales:

1. Crea una base de datos Postgres en el proveedor que prefieras (por ejemplo, desde el dashboard
   de Vercel → Storage → Postgres, o Neon, o Prisma Postgres). Copia su connection string.
2. Conecta el repositorio de GitHub a la plataforma de hosting (importar proyecto).
3. Define la variable de entorno `DATABASE_URL` en esa plataforma con la connection string del
   paso 1.
4. Corre `npx prisma migrate deploy` apuntando a esa base (una vez, para crear las tablas) y
   `npm run db:seed` para cargar el tarifario inicial.
5. Despliega. La plataforma te dará una URL pública para mostrarle al taller.

Esto requiere una cuenta en la plataforma de hosting y en el proveedor de Postgres — son pasos que
solo el dueño del proyecto puede hacer (no se pueden automatizar sin sus credenciales).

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

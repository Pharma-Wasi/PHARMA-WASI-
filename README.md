# Pharma-Wasi

> **La salud de tu hogar es nuestra prioridad.**

Aplicación web base de **Pharma-Wasi**, construida con una arquitectura modular en **React 19 + TypeScript + Vite 8** y estilos en **CSS Vanilla** basados en tokens de diseño. Está pensada para crecer hacia un backend farmacéutico real, autenticación, gestión de recetas y pasarelas de pago sin reestructurar la capa de interfaz.

## Características incluidas

- **Identidad visual propia**: Sistema de diseño en CSS Vanilla (`src/styles/`) con paleta cálida editorial (`#155B4E`, alabastro y acento terracota) y tipografía `Fraunces` + `Plus Jakarta Sans`.
- **Componentes base modulares**: `Navbar` (con búsqueda y contador de carrito), `HeroSection`, `CategoryBar`, `ProductCard`, `ProductCatalog`, `CartDrawer`, `CartItemRow` y `Footer`.
- **Enrutamiento escalable con code-splitting**: `react-router-dom` v7 con carga diferida (`React.lazy` + `Suspense`) para todas las páginas.
  - `/` — Inicio con Hero, categorías, destacados y pilares de servicio.
  - `/catalogo` — Catálogo filtrable (búsqueda sin tildes, categorías, venta libre/receta, ordenamiento) sincronizado con `?categoria=` y `?q=`.
  - `/producto/:slug` — Ficha clínica, modo de uso, precauciones, selector de cantidad y productos relacionados.
  - `/carrito` — Carrito completo con barra de envío gratis, aviso de recetas y formulario de reserva de demostración.
  - `/nosotros` — Misión, estándares de cuidado y canales de contacto.
  - `*` — Página 404.
- **Carrito persistente**: Estado global con `CartProvider` + `useReducer`, límite por stock disponible y persistencia segura en `localStorage`.
- **Datos de prueba realistas**: 12 productos farmacéuticos distribuidos en 6 categorías (10 de venta libre y 2 sujetos a receta médica), desacoplados tras `src/services/product.service.ts`.
- **Activos visuales locales**: Imágenes coherentes almacenadas en `public/images/` (sin hotlinks externos).

## Estructura de carpetas

```text
├── public/
│   ├── images/             # Imágenes del hero y categorías de productos
│   ├── _redirects          # Fallback SPA para Netlify / Cloudflare Pages
│   └── favicon.svg         # Isotipo geométrico de Pharma-Wasi
├── src/
│   ├── components/
│   │   ├── cart/           # CartDrawer, CartItemRow
│   │   ├── catalog/        # CategoryBar, ProductCard, ProductCatalog
│   │   ├── common/         # BrandLogo, PageLoader, ScrollToTop
│   │   ├── hero/           # HeroSection
│   │   └── layout/         # MainLayout, Navbar, Footer
│   ├── config/             # APP_CONFIG conectado a variables VITE_*
│   ├── context/            # CartContext y cartContextInstance
│   ├── data/               # Datos de prueba (categorías y productos)
│   ├── hooks/              # useCart, useDocumentMeta, useProductCatalog
│   ├── pages/              # Vistas lazy por ruta
│   ├── router/             # Definición de rutas con createBrowserRouter
│   ├── services/           # Abstracción de datos lista para API REST
│   ├── styles/             # reset.css, tokens.css y global.css
│   ├── types/              # Contratos TypeScript (sin enums para erasableSyntaxOnly)
│   ├── utils/              # Formateo de moneda, descuentos y búsqueda
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── vercel.json             # Rewrite SPA para Vercel
├── tsconfig.app.json       # strict: true y alias @/*
└── vite.config.ts
```

## Scripts disponibles

```bash
npm install        # Instalar dependencias
npm run dev        # Iniciar servidor de desarrollo (Vite)
npm run typecheck  # Verificar tipos con TypeScript sin emitir archivos
npm run lint       # Analizar código con Oxlint
npm run build      # Compilar tipos y generar bundle de producción en dist/
npm run preview    # Previsualizar el build de producción
```

## Variables de entorno

Copia `.env.example` a `.env` para personalizar el despliegue:

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_APP_NAME` | Nombre comercial visible | `Pharma-Wasi` |
| `VITE_APP_SLOGAN` | Eslogan principal | `La salud de tu hogar es nuestra prioridad` |
| `VITE_API_BASE_URL` | URL base del backend futuro | _(vacío — usa datos mock)_ |
| `VITE_CURRENCY_SYMBOL` | Símbolo monetario | `Bs.` |
| `VITE_FREE_SHIPPING_THRESHOLD` | Monto mínimo para envío gratis | `150` |
| `VITE_SHIPPING_COST` | Costo estándar de envío | `15` |

## Despliegue escalable

1. **Vercel**: El archivo `vercel.json` ya redirige todas las rutas SPA hacia `/index.html`.
2. **Netlify / Cloudflare Pages**: El archivo `public/_redirects` incluye la regla `/* /index.html 200`.
3. **Migración a API real**: Implementa llamadas `fetch` dentro de `src/services/product.service.ts` apuntando a `APP_CONFIG.apiBaseUrl` manteniendo las firmas y tipos de `src/types/`.

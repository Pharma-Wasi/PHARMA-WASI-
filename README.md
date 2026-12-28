# Farmacia Pharma-Wasi

> **La salud de tu hogar es nuestra prioridad.**

Aplicación web de **Farmacia Pharma-Wasi** (Cochabamba, Bolivia), construida con **React 19 + TypeScript + Vite 8** y **CSS Vanilla modular**. Incluye paleta oficial naranja (`#F59E0B`), azul limpio (`#0284C7`) y texto azul marino oscuro (`#0F172A`), moneda en **Bolivianos (`Bs.`)**, modal para subir recetas médicas y envío directo de pedidos por **WhatsApp**.

## Datos centralizados fáciles de editar

- **WhatsApp y horarios**: [src/config/app.config.ts](src/config/app.config.ts) (`WHATSAPP_NUMBER`, `WHATSAPP_DISPLAY` y `STORE_HOURS`) o mediante variables de entorno en `.env` (ver `.env.example`).
- **Productos y precios (`Bs.`)**: [src/data/products.ts](src/data/products.ts) (12 productos editables).
- **Categorías**: [src/data/categories.ts](src/data/categories.ts) (6 categorías principales).
- **Enlaces WhatsApp**: [src/utils/whatsapp.ts](src/utils/whatsapp.ts).

## Secciones y funcionalidades

- **Top Bar**: Envíos rápidos en Cochabamba, atención farmacéutica profesional y WhatsApp `+591 76913202`.
- **Navbar Sticky**: Logotipo oficial, navegación por categorías y *Ofertas del Mes*, mini buscador, botón naranja *Subir Receta* y carrito en vivo (`Bs. 0.00 (0)`). En celular colapsa en menú hamburguesa.
- **Hero en 2 columnas**: Badge con el eslogan, tarjeta dual blanca (*Sube tu Receta* + buscador con accesos rápidos a *Paracetamol*, *Vitaminas*, *Pañales* y *Pedir por WhatsApp*), 3 indicadores de confianza y fotografía editorial de atención farmacéutica.
- **3 Acciones Rápidas**: Subir Receta Médica, Delivery Rápido y Farmacéutico Online.
- **Explorar por Categoría**: Pills funcionales (*Todos*, *Medicamentos*, *Vitaminas*, *Cuidado Personal*, *Ofertas*) y grilla de 6 tarjetas cuadradas que filtran los productos en vivo.
- **Productos Destacados / Catálogo**: Tarjetas horizontales compactas con precio naranja en `Bs.`, precio anterior tachado, porcentaje de descuento y botón *Agregar*.
- **Drawer del Carrito y Modal Subir Receta**: Envío automático de pedidos y cotizaciones a `https://wa.me/59176913202?text=...`.
- **Franja WhatsApp + Footer**: Dirección en Av. Villazón Km 7 1/2, frente al Surtidor Q.K., esq. Calle Asunción, Cochabamba, Bolivia, horarios configurables, enlaces rápidos y redes sociales.

## Comandos

```bash
npm install        # Instalar dependencias
npm run dev        # Servidor de desarrollo
npm run typecheck  # Verificar tipos TypeScript
npm run lint       # Analizar código con Oxlint
npm run build      # Compilación de producción en dist/
```

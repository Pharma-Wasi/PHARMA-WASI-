# Farmacia Pharma-Wasi

> **La salud de tu hogar es nuestra prioridad.**

Aplicación web de **Farmacia Pharma-Wasi** (Cochabamba, Bolivia), construida con **React 19 + TypeScript + Vite 8**, **CSS Vanilla modular** y puente seguro con la **API REST v1 de Control Facilito** mediante **Netlify Functions**.

## Arquitectura de conexión segura (Control Facilito → Netlify → Web)

```text
Navegador (React)
  └─> src/services/product.service.ts
        └─> GET /.netlify/functions/control-facilito?resource=catalog
              └─> netlify/functions/control-facilito.ts  (usa CONTROL_FACILITO_API_KEY en servidor)
                    ├─> GET /productos?limite=200        (cabecera X-CF-Api-Key)
                    ├─> GET /inventario?limite=200&con_stock=true
                    └─> GET /categorias?limite=200
                          └─> netlify/lib/controlFacilitoMapper.ts
                                └─> Traduce español → inglés y excluye el campo sensible `costo`
```

- **Seguridad**: el frontend **nunca** recibe `CONTROL_FACILITO_API_KEY` ni `costo` (costo de compra).
- **Resiliencia**: si faltan credenciales o falla la API externa, la función y `product.service.ts` devuelven arreglos vacíos (`[]`) sin romper la interfaz.

## Variables de entorno en Netlify

Configúralas en **Netlify → Site configuration → Environment variables** (consulta [.env.example](.env.example)):

| Variable | Tipo | Descripción |
| --- | --- | --- |
| `CONTROL_FACILITO_API_KEY` | Privada (solo servidor) | Clave API de Control Facilito con permisos `catalogo:leer` e `inventario:leer` |
| `CONTROL_FACILITO_BASE_URL` | Privada (solo servidor) | URL base (`https://www.controlfacilito.com/API_REST/api/v1`) |
| `CONTROL_FACILITO_ALMACEN_ID` | Privada (opcional) | ID numérico del almacén del que se toma el stock disponible |
| `CONTROL_FACILITO_PRICE_CHANNEL` | Privada (opcional) | `precio_mall` (por defecto), `precio_menor`, `precio_mayor` o `precio_autoservicio` |
| `VITE_CATALOG_API_URL` | Pública (opcional) | Endpoint del proxy (por defecto `/.netlify/functions/control-facilito`) |

## Datos centralizados fáciles de editar

- **WhatsApp, dirección y horarios**: [src/config/app.config.ts](src/config/app.config.ts) (`WHATSAPP_NUMBER`, `WHATSAPP_DISPLAY`, `STORE_HOURS`).
- **Enlaces WhatsApp**: [src/utils/whatsapp.ts](src/utils/whatsapp.ts).
- **Mapeador de Control Facilito**: [netlify/lib/controlFacilitoMapper.ts](netlify/lib/controlFacilitoMapper.ts).

## Comandos

```bash
npm install        # Instalar dependencias
npm run dev        # Servidor de desarrollo Vite
npm run typecheck  # Verificar tipos TypeScript (frontend, config y functions)
npm run lint       # Analizar código con Oxlint
npm test           # Ejecutar pruebas unitarias del mapeador y la Netlify Function
npm run build      # Compilación de producción en dist/
```

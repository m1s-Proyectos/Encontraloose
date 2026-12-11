# Identidad visual

Encontraloose ayuda a encontrar y devolver objetos en El Salvador. La marca une tres ideas: el lugar donde se perdió algo, la búsqueda y el reencuentro entre personas.

Eslogan: **Encuentra lo que perdiste. Devuelve lo que encontraste.**

Las pantallas ya publicadas conservan su estilo provisional. Este sistema se aplica en las vistas nuevas.

## Recursos

Carpeta `src/assets/brand/`:

- `logo-horizontal.svg` y `logo-horizontal-oscuro.svg`
- `isotipo.svg` y `isotipo-oscuro.svg`
- `favicon.svg`

El sitio usa la misma marca en `public/favicon.svg`.

El isotipo es un pin. El hueco es la búsqueda, el punto turquesa es el objeto recuperado y los dos trazos laterales son las personas que se encuentran.

## Color y tipo

Los tokens viven en `src/index.css`, dentro de `@theme`.

| Token | Uso |
| --- | --- |
| `petroleo` `#0B2825` | Botón principal y texto sobre fondos claros de marca |
| `principal` `#0D9488` | Acentos y bordes |
| `turquesa` `#2DD4BF` | Foco y detalles |
| `enlace` `#115E59` | Texto de enlace y hover. Contraste AA sobre blanco |
| `fondo` `#F8FAFC` | Fondo de página |
| `blanco` `#FFFFFF` | Tarjetas |
| `tinta` `#0F172A` | Texto principal |
| `secundario` `#64748B` | Texto secundario y controles desactivados |
| `exito`, `advertencia`, `peligro`, `aviso` | Estados, con variante `*-suave` de fondo |

El botón principal usa petróleo con texto blanco. El verde `#0D9488` no se usa como texto pequeño sobre blanco.

La interfaz nueva usa **Inter**, con respaldo `ui-sans-serif, system-ui, sans-serif`, mediante la clase `font-ui`. No añade dependencias de npm.

Espaciado habitual: 8, 12, 16, 24 y 32 px. Controles con radio `rounded-xl`. Tarjetas con `rounded-2xl` y `shadow-suave`. El foco visible usa un anillo turquesa y un contorno en `enlace`.

## Componentes

Importar desde `src/components/ui`:

```tsx
import { Button, Input, Logo } from '../components/ui/index.ts'
```

| Componente | Uso |
| --- | --- |
| `Logo` | `variante` `horizontal` o `isotipo`; `tema` `claro` u `oscuro` |
| `Button` | `variant` `primary`, `secondary`, `ghost`, `danger`; `size` `sm`, `md`, `lg`; `loading` |
| `Input`, `Textarea`, `Select` | Siempre con `label`. Admiten `hint` y `error` |
| `Card` | Contenedor con título opcional |
| `Badge`, `Alert` | `tone` `neutral` o `info`, `success`, `warning`, `error` |
| `Spinner` | Indicador con texto solo para lector de pantalla |
| `EmptyState` | Título, descripción y acción opcional |

Los iconos salen de Lucide React.

## Vista de desarrollo

Con `npm run dev`, abre `/diseno`. Esa ruta no se registra en la compilación de producción.

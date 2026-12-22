# iTec Labs

Sitio de servicios de iTec Labs, el área de investigación, desarrollo e innovación de iTec Río Cuarto. TanStack Start, React 19 y Tailwind 4, con salida para Cloudflare Workers.

## Desarrollo

```bash
npm install
npm run dev
npm run engine   # motor del Data Lake en localhost:8000
npm run build
```

`npm run engine` busca el repo `datalake_engine` en `../../../TensorLabs/datalake-engine`; se cambia con `DATALAKE_ENGINE_DIR`. En producción se usa `VITE_DATALAKE_API_URL`, y el dominio del sitio tiene que estar en `CORS_ORIGINS` del motor.

Las variables de entorno están documentadas en `.env.example`.

## Marca

- Tokens de color y tipografía: `src/styles.css`. El rojo se reserva para la marca, las acciones y las alertas; los valores y gráficos usan `data` (azul).
- Cada demo tiene un color del logo, definido en `src/components/labs/demos.ts`.
- Una sección con `band-red`, `band-green`, `band-yellow`, `band-blue`, `band-night` o `band-silver` más `bg-background text-foreground` toma ese color completo.
- Las escenas 3D están en `src/components/labs/three/`. Se cargan después del primer render y tienen versión estática para movimiento reducido o sin WebGL.
- Datos de contacto: `src/lib/contact-info.ts`.

## GitHub Pages

Cada push a `main` publica https://lucasjavierperez.github.io/Itec_Labs/ con `npm run build:pages`. Es una versión estática: el formulario arma un mensaje de WhatsApp y Lab AI no está activo. El Data Lake funciona solo si el motor acepta `https://lucasjavierperez.github.io` en `CORS_ORIGINS`.

## Modelos 3D

`blender -b -P blender/build_worlds.py` regenera los mundos y sus imágenes en `public/3d`.

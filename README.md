# Patagonix Tech

> **Tienda publicada:** [https://patagonixtech.vercel.app/](https://patagonixtech.vercel.app/)

Tienda web de Patagonix. Una persona entra, mira el catálogo, arma un carrito y confirma una compra. El pago es simulado: no se pide el número de tarjeta. Quien administra carga productos, les pone una foto y cambia el estado de las órdenes.

Hay dos roles. `customer` es quien compra. `admin` entra al panel. El rol no se elige en la pantalla: el alta siempre queda como `customer`, y el primero `admin` se asigna en la consola de Firebase.

## Estructura

Los tests viven al lado del archivo que prueban (`*.test.ts` y `*.test.tsx`). Acá no se listan uno por uno.

```text
.
├── docs
│   ├── plan-de-pasos.md
│   ├── defensa-oral.md
│   └── Explicaciones.md
├── src
│   ├── main.tsx
│   ├── index.css
│   ├── app                  # router, providers, layout y encabezado
│   ├── components           # Button, TextField, Card, estados de carga, vacío y error
│   ├── features
│   │   ├── auth             # sesión, alta, perfil y rutas privadas
│   │   ├── catalog          # listado, búsqueda, ficha y precio
│   │   ├── cart             # carrito de invitado y de la sesión
│   │   ├── orders           # checkout, pago simulado e historial
│   │   └── admin            # productos, foto y estado de las órdenes
│   ├── lib
│   │   └── firebase.ts
│   ├── test                 # wrapper de providers para los tests
│   └── types
├── .env.example
├── firebase.json
├── firestore.rules
├── storage.rules
├── index.html
├── package.json
├── vercel.json
└── vite.config.ts
```

Cada feature reparte el código en `pages`, `components`, `hooks`, `services` y, donde hace falta, `context`.

## Correr el proyecto

Hace falta Node.js y npm.

```bash
npm install
cp .env.example .env
npm run dev
```

En Windows, si `cp` no existe: `copy .env.example .env`.

La tienda abre en la URL que imprime Vite, en general `http://127.0.0.1:5173/`. Sin `.env`, la pantalla avisa qué variables faltan y no se rompe en blanco.

```bash
npm test
npm run build
```

`npm test` no habla con Firebase. Lo reemplaza por mocks.

`npm run dev` sirve la tienda. La foto se sube si `.env` tiene el cloud name y el upload preset de Cloudinary.

## Configurar Firebase

1. Creá un proyecto en Firebase.
2. Activá Authentication con los proveedores Email/Password y Google. Google no agrega otra clave en el frontend.
3. Creá una app web y copiá la configuración a `.env`. Los nombres están en `.env.example`. Dejalos vacíos en el ejemplo y no subas `.env`.
4. Publicá las reglas de `firestore.rules` y de `storage.rules`. Desde esta carpeta, con el CLI logueado y el proyecto elegido:

```bash
firebase deploy --only firestore:rules,storage
```

`firebase.json` apunta a esos archivos. También se pueden pegar en la consola: Firestore, pestaña Reglas, y Storage, pestaña Reglas. Hasta publicarlas, el proyecto puede seguir con reglas de prueba.

Las colecciones son `users`, `products`, `carts` y `orders`. Cualquier otra queda cerrada.

## Primer admin

1. Registrate en la tienda con email o con Google. Eso crea `users/{uid}` con `role` `customer`.
2. En la consola de Firebase, abrí Firestore, el documento `users/{uid}` de esa cuenta, y cambiá `role` a `admin`.
3. Volvé a entrar. El encabezado muestra «Panel».

La consola no pasa por `firestore.rules`. Desde la app no se puede cambiar el propio rol: el alta exige `customer` y una edición no puede dejar otro rol. No hay una pantalla para volverse admin.

## Fotos

La foto del producto se sube desde el navegador a Cloudinary. El formulario manda el archivo a `https://api.cloudinary.com/v1_1/{cloud}/image/upload` con un upload preset sin firma, y el producto guarda `secure_url`. El API secret no entra al cliente ni al repo. Si faltan las variables, el panel dice cuáles completar. JPEG, PNG, WebP y GIF se revisan antes de subir. Sin archivo, el producto se guarda igual.

En Cloudinary:

1. Creá una cuenta en el plan Free. No pide tarjeta.
2. En el dashboard, copiá el Cloud name.
3. Settings, Upload, Upload presets, Add upload preset.
4. Signing mode: Unsigned.
5. Folder: `products`.
6. En Incoming transformation o en los formatos permitidos, limitá el preset a imágenes.
7. Guardá y copiá el nombre del preset.

En `.env`:

```bash
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

En Vercel, Environment Variables, cargá esas dos junto con las de Firebase y hacé Redeploy. Vite las escribe en el bundle al construir. Si las agregás después del deploy, la URL publicada sigue sin ellas hasta el próximo deploy.

## Servicios que no quedaron activos

La foto se diseñó primero con una URL firmada de Amazon S3. La function `api/upload-url` firmaba un PUT de 60 segundos y el navegador subía el archivo directo al bucket. Esa cuenta de Amazon no se pudo activar, así que el servicio no llegó a usarse. La function y el SDK de AWS se sacaron del repo.

Después se probó Firebase Storage. Para crear el bucket, Firebase pide el plan Blaze y una tarjeta, y esa vía no se activó. La subida que usa la app ahora es Cloudinary.

## Variables

`.env.example` lista los nombres y no tiene valores. Copialo a `.env` y completalo ahí. `.env` está en `.gitignore`. No lo subas.

Las `VITE_FIREBASE_*` las lee el navegador: son la configuración pública de la app web. `VITE_CLOUDINARY_CLOUD_NAME` y `VITE_CLOUDINARY_UPLOAD_PRESET` también van al cliente. El API secret de Cloudinary no.

## Publicar en Vercel

Todavía no hay una URL de producción. El remoto de git es `https://github.com/Miqueas7Pastori/ProyectoM5_MiqueasPastori`. El push lo hacés vos. Esta guía no reemplaza ese paso.

`vercel.json` deja el preset Vite, el build `npm run build` y la salida `dist`. El rewrite manda las rutas de la tienda a `index.html`.

1. Subí el repo a GitHub.
2. En [vercel.com](https://vercel.com), Add New, Project, e importá ese repositorio.
3. Confirmá Framework Vite, Build Command `npm run build` y Output Directory `dist`. Si el dashboard no los muestra, los toma de `vercel.json`.
4. Antes de Deploy, cargá las seis `VITE_FIREBASE_*` y las dos `VITE_CLOUDINARY_*`. Sin Firebase el build sale, pero la tienda avisa que no está configurado. Sin Cloudinary, el producto se guarda y la foto explica qué variable falta.
5. Deploy. La URL es la que muestra Vercel.
6. En Firebase, Authentication, Settings, Authorized domains, agregá el hostname de esa URL, sin `https://`.
7. Si cambiás una `VITE_`, hacé Redeploy. Vite las escribe en el bundle durante el build.

En el proyecto de Vercel, Environment Variables, para Production:

| Nombre | Dónde vive |
|---|---|
| `VITE_FIREBASE_API_KEY` | Cliente. La copiás de la app web de Firebase. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Cliente. |
| `VITE_FIREBASE_PROJECT_ID` | Cliente. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Cliente. Sigue en la config de Firebase. La foto no lo usa. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Cliente. |
| `VITE_FIREBASE_APP_ID` | Cliente. |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cliente. El cloud name del dashboard de Cloudinary. |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cliente. El nombre del preset unsigned. |

No pegues esos valores en el repo. `.env` sigue ignorado.

Cuando la URL exista, recorrés ahí: catálogo, login, carrito, checkout simulado, historial, un cliente que no entra al panel, el alta y la edición y la baja de un producto, y la subida de una foto. Las reglas de Firestore y de Storage se publican aparte.

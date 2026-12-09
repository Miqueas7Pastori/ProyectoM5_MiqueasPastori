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

`npm run dev` sirve la tienda, incluida la subida de la foto, cuando Storage está activo.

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

La foto del producto se sube a Firebase Storage, en `products/{uuid}.ext`. El navegador usa la sesión que ya tiene. No hace falta Amazon.

En la consola: Storage, Comenzar, y publicá `storage.rules`. Cualquiera puede leer `products/`, así el catálogo muestra la imagen. Escribir exige sesión, un tipo JPEG, PNG, WebP o GIF, y menos de 5 MB. Guardar el producto en Firestore sigue siendo solo de admin.

`VITE_FIREBASE_STORAGE_BUCKET` es el bucket. Ya está entre las variables de la app web.

## Servicios que no quedaron activos

La foto se diseñó primero con una URL firmada de Amazon S3. La function `api/upload-url` firmaba un PUT de 60 segundos y el navegador subía el archivo directo al bucket. Esa cuenta de Amazon no se pudo activar, así que el servicio no llegó a usarse. La function y el SDK de AWS se sacaron del repo.

El reemplazo es Firebase Storage. Para crear el bucket, Firebase pide el plan Blaze y una tarjeta. Dentro del cupo gratis de las regiones `us-central1`, `us-east1` y `us-west1` una demo de fotos no cobraría, pero sin activar el plan la subida no funciona. El resto de la tienda no depende de eso: el producto se guarda con el campo Foto vacío.

## Variables

`.env.example` lista los nombres y no tiene valores. Copialo a `.env` y completalo ahí. `.env` está en `.gitignore`. No lo subas.

Las `VITE_FIREBASE_*` las lee el navegador: son la configuración pública de la app web. La foto usa el mismo proyecto, no una clave de Amazon.

## Publicar en Vercel

Todavía no hay una URL de producción. El remoto de git es `https://github.com/Miqueas7Pastori/ProyectoM5_MiqueasPastori`. El push lo hacés vos. Esta guía no reemplaza ese paso.

`vercel.json` deja el preset Vite, el build `npm run build` y la salida `dist`. El rewrite manda las rutas de la tienda a `index.html`.

1. Subí el repo a GitHub.
2. En [vercel.com](https://vercel.com), Add New, Project, e importá ese repositorio.
3. Confirmá Framework Vite, Build Command `npm run build` y Output Directory `dist`. Si el dashboard no los muestra, los toma de `vercel.json`.
4. Antes de Deploy, cargá las seis `VITE_FIREBASE_*`. Sin ellas el build sale, pero la tienda avisa que Firebase no está configurado.
5. Deploy. La URL es la que muestra Vercel.
6. En Firebase, Authentication, Settings, Authorized domains, agregá el hostname de esa URL, sin `https://`.
7. Si cambiás una `VITE_`, hacé Redeploy. Vite las escribe en el bundle durante el build.

En el proyecto de Vercel, Environment Variables, para Production:

| Nombre | Dónde vive |
|---|---|
| `VITE_FIREBASE_API_KEY` | Cliente. La copiás de la app web de Firebase. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Cliente. |
| `VITE_FIREBASE_PROJECT_ID` | Cliente. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Cliente. Es el bucket de las fotos. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Cliente. |
| `VITE_FIREBASE_APP_ID` | Cliente. |

No pegues esos valores en el repo. `.env` sigue ignorado.

Cuando la URL exista, recorrés ahí: catálogo, login, carrito, checkout simulado, historial, un cliente que no entra al panel, el alta y la edición y la baja de un producto, y la subida de una foto. Las reglas de Firestore y de Storage se publican aparte.

## Bitácora de IA

### 1. Arquitectura

Necesitaba decidir qué markup salir de las features a `src/components`. Le pedí recorrer las pantallas y extraer solo lo que estuviera repetido de verdad, con props tipadas, sin rediseñar la marca. Usé `Button`, `TextField`, `ErrorMessage` y `Card`. No acepté una `ProductCard` genérica, ni mover las pastillas de categoría, la cantidad del carrito, el botón rojo «Sí, eliminar» ni los links que navegan. Aprendí que reutilizable es el markup que aparece en más de una feature. Si el comportamiento es de una sola pantalla, se queda ahí.

### 2. Una decisión técnica antes de implementarla

Necesitaba decidir si «Mis órdenes» pedía `orderBy('createdAt')` junto con `where('userId')`. Le pedí la lista de la más nueva a la más vieja sin frenar la pantalla por un índice compuesto. Usé el `where` por `userId` y el orden en el cliente, `ordersByDate`. La nota del índice quedó en `ORDERS_DATE_INDEX_NOTE`, para configurar Firestore, no en la cara de quien compra. No acepté traer todas las órdenes y filtrarlas en el render, ni sumar el `orderBy` antes de tener el índice. Aprendí que un `where` de un campo y un `orderBy` de otro no responden hasta que ese índice existe.

### 3. Code review

Iba a revisar `firestore.rules` contra el contrato de `users`, `products`, `carts` y `orders`. Le pedí cerrar lo que hubiera quedado abierto, sin Admin SDK en el cliente y sin una pantalla para cambiar el propio rol. Usé las cuatro colecciones como ya estaban y agregué el cierre `match /{document=**}` con `allow read, write: if false`. No acepté reescribir las condiciones que el cliente y el admin ya cumplen, ni dejar que un `updateDoc` del navegador cambie `role` a `admin`. Aprendí que esconder el panel no frena la escritura: el rol nuevo tiene que ser igual al que ya está guardado.

### 4. Casos de test, incluidos bordes

Necesitaba un solo wrapper para sesión y carrito, y tests de los componentes compartidos. Le pedí props, un estado de error y una interacción, y que el flujo de compra usara ese wrapper sin duplicarlo. Usé `renderWithProviders`, el caso de `TextField` con el campo vacío y «El email no es válido.» fuera de la etiqueta, el click de `Button` (deshabilitado no vuelve a llamar) y el `alert` de `ErrorMessage`. No acepté un test que pegue a Firebase. Dejé los bordes que ya cubrían riesgo: el carrito vacío no confirma, y un archivo que no es imagen no se sube. Aprendí que el error del campo tiene que quedar fuera del `label` para que el nombre del input siga siendo la etiqueta.

### 5. URL firmada

Necesitaba entender cómo subir la foto sin poner la clave de AWS en el navegador. Le pedí el camino navegador, function, S3, con la URL de vida corta y solo imágenes. Usé `POST /api/upload-url`, un PUT directo de 60 segundos y la URL pública en `imageUrl`. No acepté subir el archivo a través de la function, ni nombrar `AWS_SECRET_ACCESS_KEY` en el cliente. Aprendí que la firma existe para que el archivo no pase por el servidor. Amazon después no quedó disponible: la subida que corre ahora va a Firebase Storage con la sesión de la tienda.

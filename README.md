# NekoChat para Vercel 🐱

Tu app de cuentitos en chat, lista para subir gratis a Vercel.
No hay planes de paga: las monedas se ganan gratis y leer es gratis.

## Lo que trae

- Descubrir por géneros, con buscador y tendencias. Cada obra puede tener **varios géneros**.
- 9 cuentitos de ejemplo de la cuenta oficial @nekochat.
- Biblioteca con progreso, terminadas y favoritas.
- Crear chat stories escribiendo un mensaje por línea, con ayuda de Luna editora.
- Comunidad, autoras, seguir autoras, mensajes entre autoras y concursos.
- Manhwas: **solo tú, la creadora @lenwan, puedes subirlos** (PDF o imagen).
  Apartados separados: normales, **BL 💙** y **+18 🔞**.
- Tienda con bolsa dorada 🛍️ y monedas gratis (check-in diario, publicar, comentar).
- Lo único de creadora (insignia 👑, marco dorado con corona y alas, nombre dorado)
  solo aparece en tu cuenta; a las usuarias no les sale.
- Ayuda y soporte: si una usuaria te escribe, te llega el aviso 💌 con contador,
  y al responderle a ella también le llega su notificación.
- Cuentas separadas por @usuario y contraseña. Entrada como invitada para leer.

## Paso 1: subir el proyecto a Vercel

Tu equipo de Vercel ya se llama **nekochat** y estás en **New Project**.
La forma más fácil desde el teléfono es con GitHub:

1. Entra a **github.com** y crea tu cuenta gratis (puedes usar tu Google).
2. Toca **+** → **New repository**. Nombre: `nekochat`. Déjalo en **Public** o **Private**, como quieras.
3. En el repositorio toca **uploading an existing file** y sube **todo el contenido**
   de esta carpeta `nekochat-vercel` (no la carpeta, lo de adentro:
   `public`, `api`, `package.json`, `vercel.json`, `server.js`, `README.md`).
   Si te pide el ZIP, descomprímelo primero en tu teléfono.
4. Vuelve a **vercel.com**, entra a tu equipo **nekochat** → **Add New… → Project**.
5. Toca **Import** junto a tu repositorio `nekochat`.
6. No cambies nada y toca **Deploy**. Espera a que diga **Congratulations**.
7. Tu dirección queda algo como **nekochat.vercel.app**. Esa es la que compartes
   y la que Google va a empezar a conocer (tarda días o semanas en salir al buscarla).

> Desde computadora también se puede sin GitHub: instala Node, abre esta carpeta
> en la terminal y escribe `npx vercel` y luego `npx vercel --prod`.

## Paso 2: conectar la base de datos gratis (importante)

Sin base de datos, cada teléfono guarda lo suyo por separado.
Con base de datos, **las cuentas y obras de todas se guardan juntas**.

1. En Vercel, entra a tu proyecto **nekochat** → pestaña **Storage**.
2. Toca **Create Database** (o **Connect Store**) y elige **Neon** (Postgres, gratis).
3. Acepta el plan **Free**, ponle nombre `nekochat-db` y créala.
4. Vercel conecta sola la variable **DATABASE_URL**. Si te pregunta, elige tu proyecto
   y los entornos **Production, Preview y Development**.
5. Ve a **Deployments**, toca los tres puntitos del último y **Redeploy**.
6. Entra a tu página, crea tu cuenta **Amalia / @lenwan** con una contraseña
   que recuerdes (no se la digas a nadie, ni en el chat) y ya eres la creadora.

Si algún día conectas la base a mano, la única variable que necesita el proyecto es:

```
DATABASE_URL=postgresql://usuario:contrasena@servidor/base?sslmode=require
```

(En Vercel: **Settings → Environment Variables**.)

## Paso 3: usarla

- Comparte tu dirección `nekochat.vercel.app` en TikTok y WhatsApp.
- Sube tus manhwas desde **Crear → Manhwas (solo tú)** con tu cuenta @lenwan.
  Mismo título = nuevo capítulo del mismo manhwa. PDF ligero, menos de 3 MB.
  Sube solo manhwas tuyos o con permiso.
- Revisa tu bandeja en **Mi cuenta → Ayuda y soporte** y tu **Panel de creadora**.
- Para actualizar la app: sube los archivos cambiados a GitHub y Vercel
  la actualiza sola. Los datos no se borran.

## Probarla en computadora (opcional)

```
npm install
npm start
```

Y abre http://localhost:3000

## Letra chica honesta

- El plan gratis de Vercel (Hobby) es para uso personal, no comercial.
  Como quitaste los planes de paga, por ahora no hay problema.
  Si un día cobras, habría que pasar al plan de pago.
- Esta versión guarda todo el estado en una sola tabla de Postgres.
  Funciona bien para empezar; si NekoChat crece mucho, conviene
  separar cuentas, obras y archivos en tablas propias y guardar los
  PDF de manhwas en almacenamiento de archivos.
- Las contraseñas se guardan con hash SHA-256, nunca escritas.
  Aun así, usa una contraseña que no uses en otro lado.

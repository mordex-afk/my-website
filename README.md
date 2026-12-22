# Iron Factory Gym – Website

Static website (HTML + CSS + vanilla JS). No build step, no dependencies.

## Structure
```
index.html        Page markup
css/style.css     All styling and animations
js/config.js      Plans, prices, staff login hash  <-- edit this
js/app.js         Member desk, reminders, animations
favicon.svg, 404.html, robots.txt, vercel.json, package.json
```

## Run locally
```
npx serve .
```
Open http://localhost:3000

## Deploy on Vercel
See the steps in the chat, or: push to GitHub -> vercel.com/new -> import repo -> Framework "Other", leave build/output blank -> Deploy.

## Change the staff password
```
npm run hash -- yourusername yourpassword
```
Paste the printed hash into `CRED` in `js/config.js`, then redeploy.

## Edit contact details
Phone/email are in the footer of `index.html` (search for `62907` and `ironfactory@example.com`).

## Important: limits of the staff login
The login and member data are client-side only. Member records are stored in the
browser (localStorage) of the device used, and the password hash is visible in the
page source. This keeps casual visitors out but is NOT secure storage for sensitive
data. For real security and data shared across devices, add a backend (e.g. Vercel
Functions + a database such as Supabase or Vercel Postgres) with proper authentication.

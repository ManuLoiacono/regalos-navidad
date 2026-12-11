# 🎄 Cartitas de Navidad

Página para que la familia anote qué quiere para Navidad.

- Cada uno elige **"¿Quién sos?"** tocando su cara (sin usuario ni contraseña; el navegador lo recuerda).
- En **Mi cartita** agregás, editás o borrás deseos: título, link, nota y cuánto lo querés (⭐ a ⭐⭐⭐).
- Mirás las cartitas de los demás y podés marcar **"🎁 Lo regalo yo"**, así nadie repite regalo.
  El dueño de la lista **no ve** qué le reservaron, para que siga siendo sorpresa.
- Botón **📱 Compartir con QR** abajo de todo, para mostrarlo en el celu y que lo escaneen.
- Cuenta regresiva a Nochebuena y nieve cayendo, porque sí. ❄️

> Es todo "a confianza": no hay contraseñas, así que cualquiera con el link podría elegir otra cara.
> Para una familia alcanza.

## Archivos

```
public/familia.js     ← NOMBRES Y FOTOS (lo único que hay que tocar)
public/avatars/       ← acá van las fotos (ej. manuel.jpg)
public/index.html, app.js, style.css, qrcode.js   ← la página
functions/api/[[path]].js                          ← la "base de datos" (Cloudflare KV)
```

### Agregar o cambiar a alguien

1. Poné la foto en `public/avatars/` (cuadrada, ~400×400, jpg/png/webp).
2. En `public/familia.js` agregá una línea:
   ```js
   { id: "abuela", nombre: "Abuela Marta", foto: "avatars/abuela.jpg", emoji: "👵" },
   ```
3. Hacé `git push` (ver abajo).

Para una mascota (o alguien que no va a entrar), agregá `compartida: true`:
no aparece en "¿Quién sos?" y cualquiera puede sumar ideas a su lista.

## Publicarlo en Cloudflare (gratis, desde GitHub)

El código vive en GitHub (`ManuLoiacono/regalos-navidad`). Cloudflare lo publica solo cada vez que hacés `git push`.

### Una sola vez

1. Entrá a https://dash.cloudflare.com (cuenta gratis).
2. **Crear la base de datos:** menú *Storage & Databases → Workers KV → Create instance*.
   Nombre: `REGALOS`.
3. **Crear la página:** *Workers & Pages → Create → pestaña Pages → Connect to Git*.
   Autorizá GitHub y elegí `regalos-navidad`.
   - Framework preset: **None**
   - Build command: *(vacío)*
   - Build output directory: **public**
   - *Save and Deploy*.
4. **Conectar la base de datos a la página:** en el proyecto → *Settings → Bindings → Add → KV namespace*.
   Variable name: **REGALOS** · KV namespace: **REGALOS** → *Save*.
5. Volvé a *Deployments* y en el último deploy tocá **⋯ → Retry deployment**
   (para que tome la base de datos).

Te queda un link tipo `https://regalos-navidad.pages.dev`. ¡Listo! 🎉

### Cada vez que cambies algo (fotos, nombres)

```bash
git add .
git commit -m "Agrego fotos"
git push
```
Y en un minuto está publicado.

### Probarlo en tu compu antes de publicar

```bash
npx wrangler pages dev public --kv REGALOS
```
y abrí http://localhost:8788 (los datos de prueba quedan solo en tu compu).

# Fortnite — Black Friday Coupon

Recreación interactiva del recorrido de un cupón de Black Friday, preparada a partir de las grabaciones aportadas para este proyecto.

## Ejecutar

Con Node.js instalado, abre una terminal en esta carpeta y ejecuta:

```sh
node preview.cjs
```

Abre <http://127.0.0.1:8774/>. Para usar otro puerto:

```sh
node preview.cjs 8784
```

No requiere instalar dependencias.

## Recorrido

1. Abre la lupa y escribe `BLACK FRIDAY`; las letras aparecen desenfocadas. También admite `BLACKFRIDAY` y `BLAKFRIDAY`.
2. Pulsa Enter y selecciona el cupón para reproducir el giro del ticket y su activación.
3. En Shop, abre **Doki Doki Literature Club! Bundle** y pulsa **USE COUPON**.
4. El precio pasa a **0**, con el precio anterior **1,800** tachado y el icono de V-Bucks.
5. Pulsa **REDEEM** para ver el aro de confirmación, la carga y las recompensas de Yuri, Sayori y Natsuki.
6. **CLAIM ALL** muestra las tres miniaturas, **3 ITEMS COLLECTED** y la ficha **OWNED**.
7. Equipa un personaje desde Locker y vuelve a Play.

Cada apertura o recarga reinicia el recorrido. El progreso solo dura durante la sesión abierta.

## Archivos

- `index.html`, `app.js`, `app.css` y `coupon-v2.css`: interfaz y comportamiento.
- `assets/`: imágenes y videos utilizados por la aplicación.
- `preview.cjs`: servidor local de vista previa.
- `LEEME.txt`: detalles del recorrido y de los ajustes realizados.
- `coupon-assets-provenance.json` y `coupon-animation-v3-provenance.json`: procedencia de los recursos del cupón.

## Alcance

Es una demo visual e interactiva independiente. El cupón, los precios y las compras son simulados dentro de esta aplicación; no modifican Fortnite ni una cuenta de Epic Games. Los controles fuera del recorrido descrito no reproducen el juego completo.

El material de Fortnite y Doki Doki Literature Club pertenece a sus respectivos titulares. Este repositorio no otorga derechos sobre esos recursos.

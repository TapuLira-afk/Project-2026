---
tags:
  - angular
  - routing
fecha: 2026-05-08
notas:
---
---
Con Routing, decides cómo se conecta cada parte de la aplicación y cómo se accede a ella.

Es decir, vamos asociar cada componente que represente una página completa con su URL correspondiente dentro de la APP.

Accedes al archivo de las rutas (app.routes.ts) y añades el componente.
![[Pasted image 20260508133128.png]]
Comprobamos que en el main.ts está configurado correctamente el provider para las rutas:
![[Pasted image 20260508133145.png]]
Agregamos el <router-outlet /> en el app.component.html, borrando anteriormente todo su contenido.

Para comprobar el funcionamiento, accedemos a la URL que le hemos asociado al componente para poder visualizarlo.
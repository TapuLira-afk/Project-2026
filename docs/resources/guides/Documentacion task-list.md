---
tags:
  - angular
  - html
  - programacion
  - typescritp
fecha: 2026-05-27
notas:
---
---
## Estructura del proyecto
![[Pasted image 20260527083547.png]]

## Estilos del proyecto:
Para los estilos se usara @mixin para implementar los estilos en un solo archivo y luego ir implementando los estilos donde se necesite:
``` scss
// _variables

// Violetas fríos con matices azulados
$violet-lavender-mist:  #E8E0F0;  // Niebla de lavanda - muy suave, etéreo
$violet-soft-lilac:     #D4C5E8;  // Lila suave - delicado, acogedor
$violet-dusty-lavender: #B8A9D4;  // Lavanda empolvada - nostálgico, sereno
$violet-calm-mauve:     #9B8EC0;  // Malva calmado - equilibrado, meditativo
$violet-twilight:       #7E72A8;  // Crepúsculo - introspectivo, tranquilo
$violet-deep-calm:      #61568E;  // Calma profunda - estable, seguro
$violet-midnight-plum:  #4A3F74;  // Ciruela nocturna - profundo, protector

// _mixins.scss
@use 'variables' as *;

@mixin theme-primary {
  background-color: $violet-calm-mauve;
  color: $violet-midnight-plum;
  font-family: 'Inter', sans-serif;
  margin: 0;
}

@mixin tittle-page{
  font-size: 1.5rem;
  color: $violet-midnight-plum;
  text-align: center;
}

@mixin form-style {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 350px;
}

@mixin input-style {
  padding: 0.7rem 1rem;
  border: 1.5px solid #e7e0d5;
  border-radius: 10px;
  background-color: #faf8f5;
  color: #3d3629;
  font-size: 1rem;
}
:focus {
  outline: none;
  border-color: #a3b899;
}

@mixin theme-navbar-footer {
  margin: 3vh;
  border: 2px solid black;
  border-radius: 15px;
  padding: 2%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: sticky;
  gap: 5%;
  background-color: $violet-dusty-lavender;
  color: $violet-deep-calm;
  font-family: 'Inter', sans-serif;
}

@mixin theme-button {
  padding: 0.7rem 1.5rem;
  background-color: $violet-deep-calm;
  text-decoration: none;
  padding: 0.5% 2%;
  border: 2px solid black;
  border-radius: 15px;
  color: #ffffff;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

```

## Aprendizaje:
- Uso y manejo de @mixin.
## Sombras:
```scss
// Sombra suave (abajo derecha)
box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.15);

// Sombra centrada (alrededor)
box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);

// Sombra tipo tarjeta elevada
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

// Sombra hacia arriba (valores negativos)
box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.1);

// Múltiples sombras
box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
```


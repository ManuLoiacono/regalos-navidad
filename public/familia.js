// =============================================================
//  👪 LA FAMILIA — editá este archivo para agregar o cambiar gente
// =============================================================
//  - id:     identificador corto, sin espacios ni tildes (no lo cambies
//            después de que la persona cargó regalos, porque se pierde el vínculo).
//  - nombre: cómo se muestra en la página.
//  - foto:   ruta a la imagen dentro de la carpeta public/avatars/
//            (cuadrada queda mejor, ej. 400x400, .jpg/.png/.webp).
//            Si no hay foto todavía, se muestra el emoji.
//  - emoji:  se usa mientras no haya foto.
//  - compartida: true → nadie "es" esta persona (ej. una mascota): no aparece
//            en "¿Quién sos?" y CUALQUIERA puede sumar ideas a su lista.
// =============================================================

window.FAMILIA = [
  { id: "papa", nombre: "Papá", foto: "avatars/papa.jpg", emoji: "🎅" },
  { id: "mama", nombre: "Mamá", foto: "avatars/mama.jpg", emoji: "🤶" },
  { id: "manu", nombre: "Manu", foto: "avatars/manu.jpg", emoji: "🦌" },
  { id: "luchi", nombre: "Luchi", foto: "avatars/luchi.jpg", emoji: "⛄" },
  { id: "rafa", nombre: "Rafa", foto: "avatars/rafa.jpg", emoji: "🐶", compartida: true },
];

// Título que aparece arriba de todo
window.TITULO = "Las cartitas de la familia";

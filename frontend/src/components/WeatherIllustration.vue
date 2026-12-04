<template>
  <div class="weather-illustration" aria-hidden="true">
    <span class="weather-orb"></span>
    <span class="weather-cloud weather-cloud-back"></span>
    <span class="weather-cloud weather-cloud-front"></span>
  </div>
</template>

<style scoped>
.weather-illustration {
  --cloud-highlight: light-dark(#fffdf6, #f4f7ff);
  --cloud-shade: light-dark(#d8dce5, #9eacc3);
  --cloud-shadow: light-dark(rgb(51 49 69 / 23%), rgb(3 7 20 / 42%));
  --orb-color: var(--weather-orb, light-dark(#f9ce75, #dee4f3));

  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 8 / 5;
  pointer-events: none;
}

.weather-orb {
  position: absolute;
  inset-block-start: 4%;
  inset-inline-end: 15%;
  width: 39%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 25%,
      color-mix(in srgb, var(--orb-color) 45%, white), var(--orb-color) 75%);
  box-shadow: 0.25rem 0.65rem 2rem color-mix(in srgb, var(--orb-color) 22%, transparent);
}

.weather-cloud {
  position: absolute;
  filter: drop-shadow(0.2rem 0.65rem 0.65rem var(--cloud-shadow));
}

.weather-cloud::before {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(157deg, var(--cloud-highlight) 30%, var(--cloud-shade) 100%);
  /* Una sola máscara permite aplicar el mismo degradado a toda la silueta. */
  mask:
    radial-gradient(ellipse farthest-side, black 98%, transparent) left bottom / 26% 45% no-repeat,
    radial-gradient(ellipse farthest-side, black 98%, transparent) right bottom / 26% 45% no-repeat,
    linear-gradient(black, black) center bottom / 74% 45% no-repeat,
    radial-gradient(ellipse farthest-side, black 99%, transparent) 14% 41% / 37% 65% no-repeat,
    radial-gradient(ellipse farthest-side, black 99%, transparent) 56% top / 51% 88% no-repeat,
    radial-gradient(ellipse farthest-side, black 99%, transparent) 90% 62% / 28% 62% no-repeat;
  content: '';
}

.weather-cloud-back {
  inset-block-end: 27%;
  inset-inline-end: 1%;
  width: 47%;
  height: 44%;
  opacity: 0.75;
}

.weather-cloud-front {
  inset-block-end: 9%;
  inset-inline-start: 2%;
  width: 78%;
  height: 69%;
}
</style>

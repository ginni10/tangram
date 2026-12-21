(() => {
  const btn = document.getElementById("home-forma");
  const img = btn?.querySelector("img");
  if (!btn || !img) return;

  const basePath = "assets/home/forme/";
  const sequenza = [
    "1.png",
    "2.png",
    "3.png",
    "4.png",
    "5.png",
    "6.png",
    "7.png",
    "8.png",
    "logo.png",
  ];

  const ritardoInizialeMs = 500;
  const intervalloMs = 500;
  let timerId = null;
  let finished = false;

  sequenza.forEach((file) => {
    const preload = new Image();
    preload.src = basePath + file;
  });

  function mostraLogoSubito() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    finished = true;

    const url = basePath + "logo.png";
    img.src = url;
    img.alt = "Logo Tangram";
    img.hidden = false;
    btn.hidden = false;
    btn.classList.add("is-logo");
  }

  function mostraImmagine(indice) {
    if (finished) return;

    const file = sequenza[indice];
    const isLogo = file === "logo.png";
    const url = basePath + file;

    const tester = new Image();
    tester.onload = () => {
      if (finished && !isLogo) return;
      img.src = url;
      img.alt = isLogo ? "Logo Tangram" : "";
      img.hidden = false;
      btn.hidden = false;
      btn.classList.toggle("is-logo", isLogo);
    };
    tester.onerror = () => {
      console.error("Immagine non trovata:", url);
    };
    tester.src = url;

    if (isLogo) {
      finished = true;
      return;
    }

    timerId = setTimeout(() => mostraImmagine(indice + 1), intervalloMs);
  }

  window.tangramForceLogo = mostraLogoSubito;

  img.hidden = true;
  btn.hidden = true;
  timerId = setTimeout(() => mostraImmagine(0), ritardoInizialeMs);
})();
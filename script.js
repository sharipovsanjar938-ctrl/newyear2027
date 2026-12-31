(() => {
  const intro = document.querySelector("#intro");
  const greeting = document.querySelector("#greeting");
  const openButton = document.querySelector("#open-button");
  const musicButton = document.querySelector("#music-button");
  const audio = document.querySelector("#holiday-audio");
  const musicNotice = document.querySelector("#music-notice");
  const noticeClose = document.querySelector("#notice-close");
  const canvas = document.querySelector("#weather");
  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

 // MUSIQA FAYLI MANZILI
audio.src = "./music/all-i-want-for-christmas-is-you.mp3";
audio.load();

  let particles = [];
  let fireworks = [];
  let frame = 0;
  let lastFirework = 0;
  let noticeTimer;
  let isOpen = false;

  const random = (min, max) => Math.random() * (max - min) + min;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    const { width, height } = canvas.getBoundingClientRect();

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = reducedMotion.matches
      ? 24
      : Math.min(115, Math.round(width * height / 8500));

    particles = Array.from({ length: count }, () => ({
      x: random(0, width),
      y: random(0, height),
      radius: random(.65, 2.1),
      speed: random(.24, .92),
      drift: random(-.23, .23),
      opacity: random(.24, .82),
      phase: random(0, Math.PI * 2)
    }));

    if (reducedMotion.matches) {
      context.clearRect(0, 0, width, height);
      drawSnow(width, height);
    }
  }

  function drawSnow(width, height) {
    for (const flake of particles) {
      flake.phase += .012;
      flake.y += flake.speed;
      flake.x += flake.drift + Math.sin(flake.phase) * .17;

      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = random(0, width);
      }

      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;

      context.beginPath();
      context.fillStyle = `rgba(239, 247, 251, ${flake.opacity})`;
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function launchFirework(width, height, timestamp) {
    if (!isOpen || reducedMotion.matches || timestamp - lastFirework < 1500) return;
    if (Math.random() > .028) return;

    lastFirework = timestamp;

    const x = random(width * .08, width * .92);
    const y = random(height * .08, height * .47);
    const hue = random(38, 48);

    for (let index = 0; index < 32; index++) {
      const angle = Math.PI * 2 * index / 32;
      const speed = random(.7, 2.6);

      fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: random(38, 66),
        hue,
        radius: random(.8, 1.8)
      });
    }
  }

  function drawFireworks(timestamp) {
    const { width, height } = canvas.getBoundingClientRect();

    launchFirework(width, height, timestamp);

    fireworks = fireworks.filter(spark => spark.age < spark.life);

    for (const spark of fireworks) {
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += .018;
      spark.vx *= .99;
      spark.age += 1;

      const alpha = 1 - spark.age / spark.life;

      context.beginPath();
      context.fillStyle = `hsla(${spark.hue}, 83%, 78%, ${alpha})`;
      context.shadowBlur = 9;
      context.shadowColor = `hsla(${spark.hue}, 90%, 68%, ${alpha})`;

      context.arc(
        spark.x,
        spark.y,
        Math.max(0, spark.radius * alpha),
        0,
        Math.PI * 2
      );

      context.fill();
    }

    context.shadowBlur = 0;
  }

  function animate(timestamp) {
    const { width, height } = canvas.getBoundingClientRect();

    context.clearRect(0, 0, width, height);
    drawSnow(width, height);

    if (isOpen) {
      drawFireworks(timestamp);
    }

    frame = window.requestAnimationFrame(animate);
  }

  function setMusicState(playing) {
    musicButton.classList.toggle("is-playing", playing);
    musicButton.setAttribute("aria-pressed", String(playing));

    musicButton.setAttribute(
      "aria-label",
      playing ? "Musiqani pauza qilish" : "Musiqani ijro etish"
    );
  }

  function showMissingMusicNotice() {
    musicNotice.hidden = false;

    window.clearTimeout(noticeTimer);

    noticeTimer = window.setTimeout(() => {
      musicNotice.hidden = true;
    }, 9500);
  }

  async function playMusic() {
    try {
      await audio.play();

      musicNotice.hidden = true;
      setMusicState(true);

    } catch (error) {
      setMusicState(false);

      if (error.name === "NotAllowedError") return;

      showMissingMusicNotice();
    }
  }

  // OCHISH TUGMASI
  openButton.addEventListener("click", () => {
    if (isOpen) return;

    isOpen = true;

    greeting.inert = false;
    greeting.setAttribute("aria-hidden", "false");
    greeting.classList.add("is-visible");

    intro.classList.add("is-leaving");

    window.setTimeout(() => {
      intro.hidden = true;
    }, 950);

    playMusic();
  });

  // MUSIQA BOSHQARUVI
  musicButton.addEventListener("click", () => {
    if (audio.paused) {
      playMusic();
    } else {
      audio.pause();
      setMusicState(false);
    }
  });

  audio.addEventListener("playing", () => setMusicState(true));
  audio.addEventListener("pause", () => setMusicState(false));
  audio.addEventListener("error", showMissingMusicNotice);

  noticeClose.addEventListener("click", () => {
    musicNotice.hidden = true;
    window.clearTimeout(noticeTimer);
  });

  window.addEventListener("resize", resizeCanvas, { passive: true });

  reducedMotion.addEventListener?.("change", () => {
    resizeCanvas();

    if (reducedMotion.matches) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      frame = window.requestAnimationFrame(animate);
    }
  });

  resizeCanvas();

  if (!reducedMotion.matches) {
    frame = window.requestAnimationFrame(animate);
  }

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(frame);
  }, { once: true });

})();
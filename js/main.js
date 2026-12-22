/* =========================================================
   RUNA Cyber Club — Main Interactions
   - Global Liquid Glass cursor glow across the whole page
   - Interactive sacred-geometry / shattered triangles canvas
   - Smooth reveal on scroll
   - Tabs with animated indicator
   - Mobile menu, phone mask, booking form validation & toast
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------------- Mobile Menu ---------------- */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------- Global Cursor Glow ---------------- */
  const cursorGlow = document.getElementById("cursorGlow");
  let mouseX = window.innerWidth * 0.5;
  let mouseY = window.innerHeight * 0.35;
  let glowX = mouseX;
  let glowY = mouseY;
  let hasMoved = false;

  const isTouch = window.matchMedia("(pointer: coarse)").matches;

  if (!isTouch) {
    window.addEventListener(
      "pointermove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!hasMoved && cursorGlow) {
          hasMoved = true;
          cursorGlow.classList.add("is-active");
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      if (cursorGlow) cursorGlow.classList.remove("is-active");
    });

    document.addEventListener("mouseenter", () => {
      if (cursorGlow && hasMoved) cursorGlow.classList.add("is-active");
    });

    const animateGlow = () => {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      if (cursorGlow) {
        cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);
  }

  /* ---------------- Sacred Triangles & Shards Background Canvas ---------------- */
  const canvas = document.getElementById("bgGeo");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Floating triangular shards inspired by the RUNA crystal/pyramid emblem
    const shardCount = Math.min(34, Math.max(18, Math.floor((window.innerWidth * window.innerHeight) / 42000)));
    const shards = Array.from({ length: shardCount }, (_, i) => {
      const size = 10 + Math.random() * 28;
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        size,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 0.005,
        filled: i % 3 === 0,
        alpha: 0.08 + Math.random() * 0.18,
        ox: 0,
        oy: 0,
      };
    });

    // Large subtle wireframe pyramid structures (echoing the logo geometry)
    const pyramids = [
      { rx: 0.78, ry: 0.28, r: 220, speed: 0.00045, dir: 1 },
      { rx: 0.14, ry: 0.72, r: 170, speed: 0.00035, dir: -1 },
    ];

    const drawTriangle = (x, y, r, angle, strokeStyle, fillStyle, lineWidth = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawShatteredPyramid = (cx, cy, r, t, dir) => {
      const rot = t * dir;
      // Outer triangle
      drawTriangle(cx, cy, r, rot, "rgba(201, 168, 161, 0.11)", null, 1.1);
      // Inner inverted triangle (shattered facet feel)
      drawTriangle(cx, cy, r * 0.52, -rot * 1.3 + Math.PI / 3, "rgba(224, 195, 188, 0.09)", null, 0.9);
      // Offset inner shard ring
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + rot + (i * Math.PI * 2) / 3;
        const drift = Math.sin(t * 2 + i * 2) * 8;
        const sx = cx + Math.cos(a) * (r * 0.68 + drift);
        const sy = cy + Math.sin(a) * (r * 0.68 + drift);
        drawTriangle(sx, sy, r * 0.16, a + rot * 0.5, "rgba(201, 168, 161, 0.14)", "rgba(201, 168, 161, 0.03)", 0.8);
      }
    };

    let t = 0;
    const renderGeo = () => {
      t += 0.008;
      ctx.clearRect(0, 0, width, height);

      const scrollShift = window.scrollY * 0.04;

      // Subtle parallax pyramids
      pyramids.forEach((p, idx) => {
        const px = width * p.rx + (hasMoved ? (mouseX - width / 2) * (0.015 + idx * 0.01) : 0);
        const py = height * p.ry - (scrollShift % 120) + (hasMoved ? (mouseY - height / 2) * 0.012 : 0);
        drawShatteredPyramid(px, py, p.r, t * (p.speed * 1000), p.dir);
      });

      // Floating shattered triangular particles
      shards.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.vAngle;

        if (s.x < -60) s.x = width + 60;
        if (s.x > width + 60) s.x = -60;
        if (s.y < -60) s.y = height + 60;
        if (s.y > height + 60) s.y = -60;

        // Gentle shatter/repel reaction to mouse cursor
        let dx = s.x - mouseX;
        let dy = s.y - mouseY;
        const dist = Math.hypot(dx, dy);
        if (hasMoved && dist < 190 && dist > 1) {
          const force = (1 - dist / 190) * 18;
          s.ox += ((dx / dist) * force - s.ox) * 0.08;
          s.oy += ((dy / dist) * force - s.oy) * 0.08;
        } else {
          s.ox *= 0.94;
          s.oy *= 0.94;
        }

        const drawX = s.x + s.ox;
        const drawY = s.y + s.oy;
        const nearBoost = hasMoved && dist < 240 ? (1 - dist / 240) * 0.28 : 0;

        drawTriangle(
          drawX,
          drawY,
          s.size,
          s.angle,
          `rgba(224, 195, 188, ${(s.alpha + nearBoost).toFixed(3)})`,
          s.filled ? `rgba(179, 142, 135, ${(s.alpha * 0.28 + nearBoost * 0.2).toFixed(3)})` : null,
          1
        );
      });

      requestAnimationFrame(renderGeo);
    };
    requestAnimationFrame(renderGeo);
  }

  /* ---------------- Reveal on Scroll ---------------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Pricing Tabs ---------------- */
  const tabBtns = document.querySelectorAll(".tabs__btn");
  const tabsIndicator = document.getElementById("tabsIndicator");
  const panels = {
    hourly: document.getElementById("panel-hourly"),
    packages: document.getElementById("panel-packages"),
  };

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      if (tabsIndicator) {
        tabsIndicator.style.transform = `translateX(${idx * 100}%)`;
      }

      Object.entries(panels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  /* ---------------- Preselect Zone From Cards ---------------- */
  const zoneSelect = document.getElementById("zone");
  document.querySelectorAll("[data-select-zone]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (zoneSelect && btn.dataset.selectZone) {
        zoneSelect.value = btn.dataset.selectZone;
      }
    });
  });

  /* ---------------- Phone Mask (+7) ---------------- */
  const phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      let digits = phoneInput.value.replace(/\D/g, "");
      if (digits.startsWith("8")) digits = "7" + digits.slice(1);
      if (!digits.startsWith("7")) digits = "7" + digits;
      digits = digits.slice(0, 11);

      let formatted = "+7";
      if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
      if (digits.length >= 4) formatted += ")";
      if (digits.length > 4) formatted += " " + digits.slice(4, 7);
      if (digits.length > 7) formatted += "-" + digits.slice(7, 9);
      if (digits.length > 9) formatted += "-" + digits.slice(9, 11);
      phoneInput.value = formatted;
    });
  }

  /* ---------------- Toast & SmartGamer Link Handlers ---------------- */
  const toast = document.getElementById("toast");
  const toastTitle = document.getElementById("toastTitle");
  const toastText = document.getElementById("toastText");
  const toastClose = document.getElementById("toastClose");
  let toastTimer;

  const showToast = (title, text) => {
    if (!toast) return;
    if (toastTitle) toastTitle.textContent = title;
    if (toastText) toastText.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 5200);
  };

  if (toastClose && toast) {
    toastClose.addEventListener("click", () => toast.classList.remove("is-visible"));
  }

  const smartgamerMessages = {
    registration: {
      title: "Ссылка SmartGamer",
      text: "Подставьте актуальный URL регистрации клуба RUNA на платформе SmartGamer в атрибуте href.",
    },
    "google-play": {
      title: "Google Play",
      text: "Подставьте ссылку на приложение SmartGamer в Google Play в атрибуте href.",
    },
    "app-store": {
      title: "App Store",
      text: "Подставьте ссылку на приложение SmartGamer в App Store в атрибуте href.",
    },
  };

  document.querySelectorAll("[data-smartgamer-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const href = el.getAttribute("href");
      if (!href || href === "#") {
        e.preventDefault();
        const key = el.dataset.smartgamerLink;
        const msg = smartgamerMessages[key] || smartgamerMessages.registration;
        showToast(msg.title, msg.text);
      }
    });
  });

  /* ---------------- Branch Switcher (Ворошиловский, 80 / Станиславского, 132) ---------------- */
  const zonesGrid = document.getElementById("zonesGrid");
  const hourlyGrid = document.getElementById("hourlyGrid");
  const packagesGrid = document.getElementById("packagesGrid");
  const defaultZonesHTML = zonesGrid ? zonesGrid.innerHTML : "";
  const defaultHourlyHTML = hourlyGrid ? hourlyGrid.innerHTML : "";
  const defaultPackagesHTML = packagesGrid ? packagesGrid.innerHTML : "";

  const stanislavskogoZonesHTML = `
          <!-- STANDART PREMIUM -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">Старт</span>
                <h3 class="zone-card__title">STANDART PREMIUM</h3>
              </div>
              <span class="zone-card__price">150 ₽/час</span>
            </div>
            <p class="zone-card__summary">Комфортная игровая зона на RTX 5060 Ti и мониторах 380Hz Runa Tech 27'.</p>
            <ul class="specs-list">
              <li><span>Видеокарта</span><strong>RTX 5060 Ti</strong></li>
              <li><span>Процессор</span><strong>i5-14600KF</strong></li>
              <li><span>Оперативная память</span><strong>DDR5 32GB</strong></li>
              <li><span>Мониторы</span><strong>380Hz Runa Tech 27&apos;</strong></li>
              <li><span>Кресло</span><strong>Anda Seat Kaiser 3XL</strong></li>
              <li><span>Клавиатура</span><strong>Logitech G413 TKL SE</strong></li>
              <li><span>Мышь</span><strong>Logitech G Pro Hero Wireless</strong></li>
              <li><span>Наушники</span><strong>Logitech G Pro X</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Standart Premium">Забронировать</a>
          </article>

          <!-- OLYMP DEAD -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">540Hz</span>
                <h3 class="zone-card__title">OLYMP DEAD</h3>
              </div>
              <span class="zone-card__price">200 ₽/час</span>
            </div>
            <p class="zone-card__summary">Киберспортивный сетап с RTX 5060 Ti и плавным монитором 540Hz Runa Tech 27'.</p>
            <ul class="specs-list">
              <li><span>Видеокарта</span><strong>RTX 5060 Ti</strong></li>
              <li><span>Процессор</span><strong>i5-14600KF</strong></li>
              <li><span>Оперативная память</span><strong>DDR5 32GB</strong></li>
              <li><span>Мониторы</span><strong>540Hz Runa Tech 27&apos;</strong></li>
              <li><span>Кресло</span><strong>Anda Seat Kaiser 3XL</strong></li>
              <li><span>Клавиатура</span><strong>Logitech G413 TKL SE</strong></li>
              <li><span>Мышь</span><strong>Logitech G Pro Hero Wireless</strong></li>
              <li><span>Наушники</span><strong>Logitech G Pro X</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Olymp Dead">Забронировать</a>
          </article>

          <!-- SQUAD ZONE -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">Компания</span>
                <h3 class="zone-card__title">SQUAD ZONE</h3>
              </div>
              <span class="zone-card__price">250 ₽/час</span>
            </div>
            <p class="zone-card__summary">Просторная зона для игры с друзьями на RTX 5060 Ti и 540Hz с выгодными пакетами.</p>
            <ul class="specs-list">
              <li><span>Видеокарта</span><strong>RTX 5060 Ti</strong></li>
              <li><span>Процессор</span><strong>i5-14600KF</strong></li>
              <li><span>Оперативная память</span><strong>DDR5 32GB</strong></li>
              <li><span>Мониторы</span><strong>540Hz Runa Tech 27&apos;</strong></li>
              <li><span>Кресло</span><strong>Anda Seat Kaiser 3XL</strong></li>
              <li><span>Клавиатура</span><strong>Logitech G413 TKL SE</strong></li>
              <li><span>Мышь</span><strong>Logitech G Pro Hero Wireless</strong></li>
              <li><span>Наушники</span><strong>Logitech G Pro X</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Squad Zone">Забронировать</a>
          </article>

          <!-- KILLER FPS -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">RTX 5070 Ti</span>
                <h3 class="zone-card__title">KILLER FPS</h3>
              </div>
              <span class="zone-card__price">300 ₽/час</span>
            </div>
            <p class="zone-card__summary">Максимальный FPS в шутерах: связка RTX 5070 Ti, 7600X3D и 540Hz.</p>
            <ul class="specs-list">
              <li><span>Видеокарта</span><strong>RTX 5070 Ti</strong></li>
              <li><span>Процессор</span><strong>7600X3D</strong></li>
              <li><span>Оперативная память</span><strong>DDR5 32GB</strong></li>
              <li><span>Мониторы</span><strong>540Hz Runa Tech 27&apos;</strong></li>
              <li><span>Кресло</span><strong>Anda Seat Kaiser 3XL</strong></li>
              <li><span>Клавиатура</span><strong>Gravastar Mercury K1</strong></li>
              <li><span>Мышь</span><strong>Logitech Superlight 2</strong></li>
              <li><span>Наушники</span><strong>Logitech G Pro X 2 Wireless</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Killer FPS">Забронировать</a>
          </article>

          <!-- HYPE -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">VIP</span>
                <h3 class="zone-card__title">HYPE</h3>
              </div>
              <span class="zone-card__price">300 ₽/час</span>
            </div>
            <p class="zone-card__summary">Повышенный комфорт и флагманское железо для долгих игровых сессий.</p>
            <ul class="specs-list">
              <li><span>Видеокарта</span><strong>RTX 5070 Ti</strong></li>
              <li><span>Процессор</span><strong>7600X3D</strong></li>
              <li><span>Оперативная память</span><strong>DDR5 32GB</strong></li>
              <li><span>Мониторы</span><strong>540Hz Runa Tech 27&apos;</strong></li>
              <li><span>Кресло</span><strong>Anda Seat Kaiser 3XL</strong></li>
              <li><span>Клавиатура</span><strong>Gravastar Mercury K1</strong></li>
              <li><span>Мышь</span><strong>Logitech Superlight 2</strong></li>
              <li><span>Наушники</span><strong>Logitech G Pro X 2 Wireless</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Hype">Забронировать</a>
          </article>

          <!-- PS5 ROOMS -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">Console Lounge</span>
                <h3 class="zone-card__title">PS5 ROOMS</h3>
              </div>
              <span class="zone-card__price">350 ₽/час</span>
            </div>
            <p class="zone-card__summary">Лаунж-комнаты с PlayStation 5 и большим экраном 4K 86&quot; дюймов.</p>
            <ul class="specs-list">
              <li><span>Экран</span><strong>4K 86&quot; дюймов</strong></li>
              <li><span>Консоль</span><strong>PlayStation 5</strong></li>
              <li><span>Геймпады</span><strong>DualSense</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="PS5 Rooms">Забронировать</a>
          </article>

          <!-- КИНОТЕАТР DOLBY ATMOS -->
          <article class="zone-card glass-card reveal is-visible">
            <div class="zone-card__head">
              <div>
                <span class="zone-card__badge">Кинозал</span>
                <h3 class="zone-card__title">КИНОТЕАТР DOLBY ATMOS</h3>
              </div>
              <span class="zone-card__price">1500 ₽/час</span>
            </div>
            <p class="zone-card__summary">Приватный кинозал с объёмным звуком Dolby Atmos для компании.</p>
            <ul class="specs-list">
              <li><span>Звук</span><strong>Dolby Atmos</strong></li>
              <li><span>Тариф ночь (23:00–08:00)</span><strong>5000 ₽</strong></li>
            </ul>
            <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Кинотеатр Dolby Atmos">Забронировать</a>
          </article>
  `;

  const stanislavskogoHourlyHTML = `
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Standart Premium</h3><span class="price-card__badge">Старт</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>150 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>650 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Standart Premium">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Olymp Dead</h3><span class="price-card__badge">540Hz</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>200 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>1000 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Olymp Dead">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Squad Zone</h3><span class="price-card__badge">Компания</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>250 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>1200 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Squad Zone">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Killer FPS</h3><span class="price-card__badge">RTX 5070 Ti</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>300 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>1500 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Killer FPS">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Hype</h3><span class="price-card__badge">VIP</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>300 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>1500 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Hype">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>PS5 Rooms</h3><span class="price-card__badge">4K 86&quot;</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>350 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>1000 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="PS5 Rooms">Забронировать</a>
            </div>
            <div class="price-card glass-card reveal is-visible">
              <div class="price-card__head"><h3>Кинотеатр Dolby Atmos</h3><span class="price-card__badge">Кинозал</span></div>
              <ul class="price-list">
                <li><span>1 час</span><strong>1500 ₽</strong></li>
                <li><span>Ночь (23:00–08:00)</span><strong>5000 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Кинотеатр Dolby Atmos">Забронировать</a>
            </div>
  `;

  const stanislavskogoPackagesHTML = `
            <div class="price-card glass-card">
              <div class="price-card__head"><h3>Standart Premium</h3><span class="price-card__badge">Пакеты</span></div>
              <ul class="price-list">
                <li><span>4 часа</span><strong>500 ₽</strong></li>
                <li><span>6 часов</span><strong>700 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Standart Premium">Забронировать</a>
            </div>
            <div class="price-card glass-card">
              <div class="price-card__head"><h3>Olymp Dead</h3><span class="price-card__badge">Пакеты</span></div>
              <ul class="price-list">
                <li><span>4 часа</span><strong>700 ₽</strong></li>
                <li><span>6 часов</span><strong>900 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Olymp Dead">Забронировать</a>
            </div>
            <div class="price-card glass-card">
              <div class="price-card__head"><h3>Squad Zone</h3><span class="price-card__badge">Пакеты</span></div>
              <ul class="price-list">
                <li><span>4 часа</span><strong>900 ₽</strong></li>
                <li><span>6 часов</span><strong>1100 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="Squad Zone">Забронировать</a>
            </div>
            <div class="price-card glass-card">
              <div class="price-card__head"><h3>PS5 Rooms</h3><span class="price-card__badge">Пакеты</span></div>
              <ul class="price-list">
                <li><span>4 часа</span><strong>1000 ₽</strong></li>
                <li><span>6 часов</span><strong>1500 ₽</strong></li>
              </ul>
              <a href="#booking" class="btn btn--glass btn--full" data-select-zone="PS5 Rooms">Забронировать</a>
            </div>
  `;

  const BRANCHES = {
    voroshilovsky: {
      heroBadge: "Ростов-на-Дону • Ворошиловский, 80",
      zonesEyebrow: "Hardware | Ворошиловский, 80",
      address: "Ростов-на-Дону, Ворошиловский, 80",
      phoneDisplay: "+7 (933) 666-66-87",
      phoneHref: "tel:+79336666687",
      vkText: "vk.ru/runarostov1",
      footerVkText: "VK: runarostov1",
      vkHref: "https://vk.ru/runarostov1",
      mapTitle: "RUNA на Яндекс.Картах — Ворошиловский, 80",
      mapSrc: "https://yandex.ru/map-widget/v1/?from=mapframe&ll=39.713988%2C47.234616&mode=search&oid=127196584099&ol=biz&z=17",
      zonesHTML: defaultZonesHTML,
      hourlyHTML: defaultHourlyHTML,
      packagesHTML: defaultPackagesHTML,
    },
    stanislavskogo: {
      heroBadge: "Ростов-на-Дону • Станиславского, 132",
      zonesEyebrow: "Hardware | Станиславского, 132",
      address: "Ростов-на-Дону, ул. Станиславского, 132",
      phoneDisplay: "+7 (908) 187-61-61",
      phoneHref: "tel:+79081876161",
      vkText: "vk.ru/runarostov",
      footerVkText: "VK: runarostov",
      vkHref: "https://vk.ru/runarostov",
      mapTitle: "RUNA на Яндекс.Картах — Станиславского, 132",
      mapSrc: "https://yandex.ru/map-widget/v1/?display-text=Runa&from=mapframe&ll=39.721283%2C47.219324&mode=search&oid=197073601719&ol=biz&sll=39.661213%2C47.254527&sspn=0.380616%2C0.202128&text=chain_id%3A%28109248409451%29&z=17.05",
      zonesHTML: stanislavskogoZonesHTML,
      hourlyHTML: stanislavskogoHourlyHTML,
      packagesHTML: stanislavskogoPackagesHTML,
    },
  };

  const applyBranch = (branchKey) => {
    const data = BRANCHES[branchKey] || BRANCHES.voroshilovsky;
	
    document.querySelectorAll(".branch-switcher__btn").forEach((btn) => {
      const active = btn.dataset.branch === branchKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
	  const targetAlbum = branchKey === "stanislavskogo" ? "stanislavsky" : "voroshilovsky";
	const galleryTab = document.querySelector(`.runa-tab[data-album="${targetAlbum}"]`);
	if (galleryTab && !galleryTab.classList.contains("is-active")) {
	galleryTab.click();
	}
    });

    const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    const setLink = (id, href, text, aria) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute("href", href);
      if (text !== null) el.textContent = text;
      if (aria) el.setAttribute("aria-label", aria);
    };

    setText("heroBadgeText", data.heroBadge);
    setText("zonesEyebrow", data.zonesEyebrow);
    setText("contactAddress", data.address);
    setLink("headerPhone", data.phoneHref, data.phoneDisplay);
    setLink("headerCallBtn", data.phoneHref, null, "Позвонить в клуб RUNA по телефону " + data.phoneDisplay);
    setLink("contactPhone", data.phoneHref, data.phoneDisplay);
    setLink("footerPhone", data.phoneHref, data.phoneDisplay);
    setLink("contactVk", data.vkHref, data.vkText);
    setLink("footerVk", data.vkHref, data.footerVkText);

    const mapIframe = document.getElementById("contactsMapIframe");
    if (mapIframe && mapIframe.getAttribute("src") !== data.mapSrc) {
      mapIframe.setAttribute("title", data.mapTitle);
      mapIframe.setAttribute("src", data.mapSrc);
    }

    if (zonesGrid) {
      zonesGrid.innerHTML = data.zonesHTML;
      zonesGrid.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
    if (hourlyGrid) {
      hourlyGrid.innerHTML = data.hourlyHTML;
      hourlyGrid.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
    if (packagesGrid) {
      packagesGrid.innerHTML = data.packagesHTML;
      packagesGrid.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }

    document.querySelectorAll(".mobile-branch-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.branch === branchKey);
    });
    try { localStorage.setItem("runa_branch", branchKey); } catch (_) {}
  };

  document.querySelectorAll(".branch-switcher__btn").forEach((btn) => {
    btn.addEventListener("click", () => applyBranch(btn.dataset.branch));
  });

  document.querySelectorAll(".mobile-branch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyBranch(btn.dataset.branch);
      if (nav && burger) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  });


  try {
    const savedBranch = localStorage.getItem("runa_branch");
    if (savedBranch && BRANCHES[savedBranch]) {
      applyBranch(savedBranch);
    }
  } catch (_) {}

});

/* === RUNA Gallery (v7) === */
(() => {
  const BASE_PATH = "assets/images";

  const ALBUMS = {
    voroshilovsky: {
      title: "Клуб на Ворошиловском",
      prefix: "v",
      count: 10,
    },
    stanislavsky: {
      title: "Клуб на Станиславского",
      prefix: "s",
      count: 10,
    },
  };

  const grid = document.getElementById("runaGalleryGrid");
  const tabs = [...document.querySelectorAll(".runa-tab")];
  const lightbox = document.getElementById("runaLightbox");
  const lightboxImg = document.getElementById("runaLightboxImg");
  const lightboxAlbum = document.getElementById("runaLightboxAlbum");
  const lightboxCounter = document.getElementById("runaLightboxCounter");

  if (!grid || !lightbox) return;

  let currentAlbumKey = "voroshilovsky";
  let currentIndex = 0;

  const getItems = (key) => {
    const cfg = ALBUMS[key];
    return Array.from({ length: cfg.count }, (_, i) => {
      const n = i + 1;
      const file = `${cfg.prefix}_${n}.jpeg`;
      return {
        src: `${BASE_PATH}/${file}`,
        file,
        alt: `${cfg.title} — фото ${n}`,
        albumTitle: cfg.title,
      };
    });
  };

  const renderAlbum = (key) => {
    currentAlbumKey = key;
    const items = getItems(key);
    grid.dataset.activeAlbum = key;
    grid.innerHTML = "";

    items.forEach((item, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "runa-card";
      card.style.setProperty("--stagger", `${idx * 45}ms`);
      card.setAttribute("aria-label", `Открыть ${item.alt}`);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => card.classList.add("runa-card--missing"), { once: true });

      const meta = document.createElement("span");
      meta.className = "runa-card__meta";
      meta.innerHTML = `<span>${item.file}</span><span>#${String(idx + 1).padStart(2, "0")}</span>`;

      card.append(img, meta);
      card.addEventListener("click", () => openLightbox(idx, card));
      grid.appendChild(card);

      requestAnimationFrame(() => card.classList.add("is-visible"));
    });
  };

  const preloadNeighbor = (index) => {
    const items = getItems(currentAlbumKey);
    [index - 1, index + 1].forEach((i) => {
      if (items[i]) {
        const pre = new Image();
        pre.src = items[i].src;
      }
    });
  };

  const updateLightbox = (index, originCard = null) => {
    const items = getItems(currentAlbumKey);
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];

    if (originCard) {
      const rect = originCard.getBoundingClientRect();
      const ox = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
      const oy = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
      lightboxImg.style.setProperty("--origin-x", `${ox.toFixed(1)}%`);
      lightboxImg.style.setProperty("--origin-y", `${oy.toFixed(1)}%`);
    }

    lightboxImg.style.opacity = "0";
    lightboxImg.style.transform = "scale(0.94)";
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxAlbum.textContent = item.albumTitle;
    lightboxCounter.textContent = `${item.file} · ${currentIndex + 1} / ${items.length}`;

    lightboxImg.onload = () => {
      requestAnimationFrame(() => {
        lightboxImg.style.opacity = "1";
        lightboxImg.style.transform = "scale(1)";
      });
    };

    preloadNeighbor(currentIndex);
  };

  const openLightbox = (index, originCard) => {
    updateLightbox(index, originCard);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

	tabs.forEach((tab) => {
		tab.addEventListener("click", () => {
      const albumKey = tab.dataset.album;
      // Сопоставляем ключ альбома с ключом филиала в шапке
      const branchKey = albumKey === "stanislavsky" ? "stanislavskogo" : "voroshilovsky";

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderAlbum(albumKey);

      // Переключаем филиал в верхней панели (обновит и контакты, и карту, и цены)
      const headerBtn = document.querySelector(`.branch-switcher__btn[data-branch="${branchKey}"]`);
      if (headerBtn && !headerBtn.classList.contains("is-active")) {
        headerBtn.click();
      }
    });
  });

  const handleClose = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    closeLightbox();
  };
  lightbox.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", handleClose);
    el.addEventListener("touchend", handleClose, { passive: false });
  });
  lightbox.querySelector(".runa-lightbox__nav--prev")?.addEventListener("click", () => updateLightbox(currentIndex - 1));
  lightbox.querySelector(".runa-lightbox__nav--next")?.addEventListener("click", () => updateLightbox(currentIndex + 1));

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") updateLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") updateLightbox(currentIndex + 1);
  });

  renderAlbum(currentAlbumKey);
})();

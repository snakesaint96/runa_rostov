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

  /* ---------------- Booking Form Validation & Toast ---------------- */
  const form = document.getElementById("bookingForm");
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

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const requiredFields = form.querySelectorAll("[required]");
      requiredFields.forEach((field) => {
        const errorEl = field.parentElement?.querySelector(".field__error");
        let fieldValid = field.value.trim() !== "";
        if (field.id === "phone") {
          fieldValid = field.value.replace(/\D/g, "").length === 11;
        }
        field.classList.toggle("is-invalid", !fieldValid);
        if (errorEl) {
          errorEl.textContent = fieldValid ? "" : "Заполните поле корректно";
        }
        if (!fieldValid) valid = false;
      });

      if (!valid) return;

      const name = form.name.value.trim();
      const zone = form.zone.value;
      const duration = form.duration.value;

      showToast(
        "Заявка сформирована!",
        `${name}, ждём вас в зоне ${zone} (${duration}). Подтвердим бронь по телефону +7 (933) 666-66-87.`
      );
      form.reset();
    });
  }
});


// Đường dẫn Web App Google Apps Script
var API_URL = "https://script.google.com/macros/s/AKfycbxhboku5fK4jc7tGhqSkAJ48o09pOHsv6gyxN9ZgMlk-R2OScU76wK69Pje5TchSY7e7Q/exec";
const VANBAN_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxXZqRRG31Fc3eCmmrqVf7NV9VtSDb5MCWdM_woVyX2x-gh8lrLYTsYXW3U0DccBbutxw/exec";

// CẤU HÌNH MÙA SỰ KIỆN ('none' | 'noel' | 'tet' | 'xtn')
var ACTIVE_EVENT = 'tet';

/* ==========================================================================
   1. BẢO VỆ & CHẶN TẢI / SAO CHÉP GIAO DIỆN (CHO PHÉP COPY TRONG SWEETALERT2)
   ========================================================================== */
(function initAntiCopyAndSave() {
  if (window.__ANTI_COPY_LOADED__) return;
  window.__ANTI_COPY_LOADED__ = true;

  const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
  if (isLocal) return;

  function isInsideSwal(target) {
    return !!(target && target.closest && target.closest(".swal2-popup, .allow-copy"));
  }

  document.addEventListener("contextmenu", function (e) {
    if (isInsideSwal(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", function (e) {
    if (isInsideSwal(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener("copy", function (e) {
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName) || isInsideSwal(e.target)) {
      return;
    }
    e.preventDefault();
  });

  document.addEventListener("cut", function (e) {
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName) || isInsideSwal(e.target)) {
      return;
    }
    e.preventDefault();
  });

  const protectStyle = document.createElement("style");
  protectStyle.textContent = `
    body, img, svg {
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
      -webkit-touch-callout: none !important;
    }
    input, textarea, .swal2-popup, .swal2-popup *, .allow-copy, .allow-copy * {
      -webkit-user-select: text !important;
      -moz-user-select: text !important;
      -ms-user-select: text !important;
      user-select: text !important;
    }
    @media print {
      body { display: none !important; }
    }
  `;
  document.head.appendChild(protectStyle);

  document.addEventListener("keydown", function (e) {
    const key = e.key.toUpperCase();
    const isInput = ["INPUT", "TEXTAREA"].includes(e.target.tagName);
    const inSwal = isInsideSwal(e.target);

    if (e.key === "F12") {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && !e.shiftKey && (key === "U" || key === "S" || key === "P")) {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && !e.shiftKey && !isInput && !inSwal && (key === "A" || key === "C")) {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && e.shiftKey && (key === "I" || key === "J" || key === "C")) {
      e.preventDefault();
      return false;
    }
    if (e.metaKey && (key === "U" || key === "S" || key === "P" || (e.altKey && (key === "I" || key === "J" || key === "C")))) {
      e.preventDefault();
      return false;
    }
  });
})();

/* ==========================================================================
   2. CẤU HÌNH HIỆU ỨNG SỰ KIỆN ĐA MÙA (TỰ ĐỘNG CHẠY TRÊN MỌI TRANG CÓ CONFIG)
   ========================================================================== */
(function initGlobalEventTheme() {
  if (window.__EVENT_THEME_LOADED__) return;
  window.__EVENT_THEME_LOADED__ = true;

  if (!ACTIVE_EVENT || ACTIVE_EVENT === 'none') return;

  const EVENT_PRESETS = {
    noel: {
      particleType: 'snow',
      particleCount: 75,
      showTopLights: true,
      lightColors: ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8'],
      cornerDeco: '🎄🎁'
    },
    tet: {
      particleType: 'blossom',
      particleCount: 45,
      showTopLights: true,
      lightColors: ['#dc2626', '#facc15', '#f97316', '#ef4444'],
      cornerDeco: '🏮🧧'
    },
    xtn: {
      particleType: 'sparkle',
      particleCount: 40,
      showTopLights: false,
      lightColors: [],
      cornerDeco: '⭐🌱'
    }
  };

  const cfg = EVENT_PRESETS[ACTIVE_EVENT];
  if (!cfg) return;

  function renderEventUI() {
    if (document.getElementById('globalEventCanvas')) return;

    const style = document.createElement('style');
    style.textContent = `
      #globalEventCanvas {
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        pointer-events: none; z-index: 9999;
      }
      .global-event-lights {
        position: fixed; top: -6px; left: 0; width: 100%; height: 34px;
        pointer-events: none; z-index: 9998;
        display: flex; justify-content: space-around; overflow: hidden;
      }
      .global-event-bulb {
        width: 10px; height: 15px;
        border-radius: 50% 50% 50% 50% / 35% 35% 65% 65%;
        position: relative; margin-top: 8px;
        animation: globalEventTwinkle 1.6s infinite alternate;
      }
      .global-event-bulb::before {
        content: ''; position: absolute; top: -4px; left: 2px;
        width: 6px; height: 5px; background: #1e293b; border-radius: 2px;
      }
      @keyframes globalEventTwinkle {
        0% { opacity: 0.45; transform: scale(0.92); }
        100% { opacity: 1; transform: scale(1.08); }
      }
      .global-event-corner {
        position: fixed; bottom: 16px; left: 18px; font-size: 26px;
        opacity: 0.75; pointer-events: none; z-index: 9997; user-select: none;
      }
      /* Tuần lộc (Noel) */
      .global-event-reindeer {
        position: fixed;
        bottom: 18px;
        right: 32px;
        width: 85px;
        height: 100px;
        pointer-events: none;
        z-index: 9998;
        user-select: none;
        filter: drop-shadow(0 6px 12px rgba(15, 23, 42, 0.16));
      }
      .reindeer-head-group {
        transform-origin: 32px 36px;
        animation: reindeerHeadTilt 2.8s ease-in-out infinite;
      }
      @keyframes reindeerHeadTilt {
        0%, 100% { transform: rotate(-6deg); }
        50% { transform: rotate(7deg); }
      }
      /* Lồng đèn đỏ đung đưa (Tết) */
      .global-event-lantern {
        position: fixed;
        top: 18px;
        right: 26px;
        font-size: 38px;
        pointer-events: none;
        z-index: 9998;
        user-select: none;
        transform-origin: top center;
        animation: lanternSwing 3s ease-in-out infinite;
        filter: drop-shadow(0 6px 12px rgba(220, 38, 38, 0.25));
      }
      @keyframes lanternSwing {
        0%, 100% { transform: rotate(-7deg); }
        50% { transform: rotate(7deg); }
      }
      @media (max-width: 640px) {
        .global-event-reindeer { width: 56px; height: 66px; bottom: 10px; right: 12px; }
        .global-event-lantern { font-size: 28px; top: 14px; right: 14px; }
      }
    `;
    document.head.appendChild(style);

    const canvas = document.createElement('canvas');
    canvas.id = 'globalEventCanvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    if (cfg.showTopLights && cfg.lightColors.length > 0) {
      const lightsBar = document.createElement('div');
      lightsBar.className = 'global-event-lights';
      const count = Math.floor(window.innerWidth / 65);
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement('div');
        bulb.className = 'global-event-bulb';
        const color = cfg.lightColors[i % cfg.lightColors.length];
        bulb.style.background = color;
        bulb.style.boxShadow = `0 2px 10px ${color}`;
        bulb.style.animationDelay = `${(i % 4) * 0.4}s`;
        lightsBar.appendChild(bulb);
      }
      document.body.appendChild(lightsBar);
    }

    const corner = document.createElement('div');
    corner.className = 'global-event-corner';
    corner.textContent = cfg.cornerDeco;
    document.body.appendChild(corner);

    if (ACTIVE_EVENT === 'noel') {
      const reindeer = document.createElement('div');
      reindeer.className = 'global-event-reindeer';
      reindeer.innerHTML = `
        <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="23" y="54" width="5" height="14" rx="2.5" fill="#92400E"/>
          <rect x="36" y="54" width="5" height="14" rx="2.5" fill="#92400E"/>
          <ellipse cx="32" cy="48" rx="12" ry="13" fill="#B45309"/>
          <ellipse cx="32" cy="49" rx="7" ry="9" fill="#FDE68A"/>
          <path d="M21 37C26 40 38 40 43 37" stroke="#DC2626" stroke-width="5" stroke-linecap="round"/>
          <path d="M37 38L41 47" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round"/>
          <g class="reindeer-head-group">
            <path d="M25 18L20 7M22 12L17 11M23 10L26 6" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M39 18L44 7M42 12L47 11M41 10L38 6" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
            <ellipse cx="18" cy="22" rx="4.5" ry="2.5" transform="rotate(-25 18 22)" fill="#B45309"/>
            <ellipse cx="46" cy="22" rx="4.5" ry="2.5" transform="rotate(25 46 22)" fill="#B45309"/>
            <circle cx="32" cy="25" r="12" fill="#B45309"/>
            <ellipse cx="32" cy="29" rx="7.5" ry="5.5" fill="#FCD34D"/>
            <circle cx="27.5" cy="22.5" r="1.7" fill="#1E293B"/>
            <circle cx="36.5" cy="22.5" r="1.7" fill="#1E293B"/>
            <circle cx="32" cy="27.5" r="3" fill="#EF4444"/>
            <circle cx="31" cy="26.5" r="1" fill="#FCA5A5"/>
          </g>
        </svg>
      `;
      document.body.appendChild(reindeer);
    } else if (ACTIVE_EVENT === 'tet') {
      const lantern = document.createElement('div');
      lantern.className = 'global-event-lantern';
      lantern.textContent = '🏮';
      document.body.appendChild(lantern);
    }

    let items = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    function spawn() {
      const max = Math.min(Math.floor(window.innerWidth / 18), cfg.particleCount);
      items = Array.from({ length: max }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 4 + 2,
        vy: Math.random() * 0.9 + 0.4,
        vx: Math.random() * 0.6 - 0.3,
        a: Math.random() * Math.PI * 2,
        va: (Math.random() - 0.5) * 0.04,
        yellow: Math.random() > 0.45
      }));
    }
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of items) {
        p.a += p.va;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.4;
        if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.x < -10) p.x = canvas.width + 10;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        if (cfg.particleType === 'snow') {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.shadowColor = 'rgba(2, 132, 199, 0.35)';
          ctx.shadowBlur = 4;
          ctx.fill();
        } else if (cfg.particleType === 'blossom') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.1, p.r * 0.65, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.yellow ? 'rgba(250, 204, 21, 0.85)' : 'rgba(244, 114, 182, 0.85)';
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 6;
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => { resize(); spawn(); });
    resize();
    spawn();
    loop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderEventUI);
  } else {
    renderEventUI();
  }
})();
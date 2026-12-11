// Đường dẫn Web App Google Apps Script
var API_URL = "https://script.google.com/macros/s/AKfycbxhboku5fK4jc7tGhqSkAJ48o09pOHsv6gyxN9ZgMlk-R2OScU76wK69Pje5TchSY7e7Q/exec";

// CẤU HÌNH MÙA SỰ KIỆN ('none' | 'noel' | 'tet' | 'xtn')
var ACTIVE_EVENT = 'noel';

/* ==========================================================================
   1. BẢO VỆ & CHẶN TẢI / SAO CHÉP GIAO DIỆN
   ========================================================================== */
(function initAntiCopyAndSave() {
  if (window.__ANTI_COPY_LOADED__) return;
  window.__ANTI_COPY_LOADED__ = true;

  const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
  if (isLocal) return;

  document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });

  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });

  document.addEventListener("copy", function (e) {
    if (!["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
      e.preventDefault();
    }
  });
  document.addEventListener("cut", function (e) {
    if (!["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
      e.preventDefault();
    }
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
    input, textarea {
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

    if (e.key === "F12") {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && !e.shiftKey && (key === "U" || key === "S" || key === "P")) {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && !e.shiftKey && !isInput && (key === "A" || key === "C")) {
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
      btnIcon: '❄️',
      btnTextOff: 'Tắt hiệu ứng Noel',
      btnTextOn: 'Bật hiệu ứng Noel',
      btnColor: '#be123c',
      btnBorder: '#fecdd3',
      particleType: 'snow',
      particleCount: 75,
      showTopLights: true,
      lightColors: ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8'],
      badgeText: '🎅 Giáng sinh an lành & Ấm áp cùng Tuổi trẻ Y Dược',
      cornerDeco: '🎄🎁'
    },
    tet: {
      btnIcon: '🌸',
      btnTextOff: 'Tắt hoa Tết',
      btnTextOn: 'Bật hoa Tết',
      btnColor: '#b91c1c',
      btnBorder: '#fde047',
      particleType: 'blossom',
      particleCount: 45,
      showTopLights: true,
      lightColors: ['#dc2626', '#facc15', '#f97316', '#ef4444'],
      badgeText: '🧧 Chúc Mừng Năm Mới – Vạn Sự Như Ý',
      cornerDeco: '🏮🧧'
    },
    xtn: {
      btnIcon: '✨',
      btnTextOff: 'Tắt hiệu ứng',
      btnTextOn: 'Bật hiệu ứng',
      btnColor: '#0369a1',
      btnBorder: '#bae6fd',
      particleType: 'sparkle',
      particleCount: 40,
      showTopLights: false,
      lightColors: [],
      badgeText: '🔥 Tuổi trẻ Y Dược – Xung kích & Tình nguyện',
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
        pointer-events: none; z-index: 9999; transition: opacity 0.35s ease;
      }
      .global-event-btn {
        position: fixed; bottom: 18px; right: 18px; z-index: 10000;
        background: rgba(255, 255, 255, 0.94); backdrop-filter: blur(8px);
        border: 1.5px solid ${cfg.btnBorder}; color: ${cfg.btnColor};
        font-family: inherit; font-size: 12px; font-weight: 700;
        padding: 8px 14px; border-radius: 99px; cursor: pointer;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
        display: flex; align-items: center; gap: 6px;
        transition: transform 0.2s ease;
      }
      .global-event-btn:hover { transform: translateY(-2px); }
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
      .global-event-badge {
        margin-top: 10px; display: inline-flex; align-items: center; gap: 6px;
        background: #ffffff; border: 1px solid ${cfg.btnBorder}; color: ${cfg.btnColor};
        font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 99px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      }
    `;
    document.head.appendChild(style);

    const canvas = document.createElement('canvas');
    canvas.id = 'globalEventCanvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let lightsBar = null;
    if (cfg.showTopLights && cfg.lightColors.length > 0) {
      lightsBar = document.createElement('div');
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

    // Tự động gắn badge lời chúc cho cả 2 hệ thống web
    const brandBox = document.querySelector('.brand-top-section') || document.querySelector('.hero-glow-card h2');
    if (brandBox && cfg.badgeText) {
      const badge = document.createElement('div');
      badge.className = 'global-event-badge';
      badge.textContent = cfg.badgeText;
      if (brandBox.tagName === 'H2') {
        brandBox.insertAdjacentElement('afterend', badge);
      } else {
        brandBox.appendChild(badge);
      }
    }

    let isRunning = true;
    const btn = document.createElement('button');
    btn.className = 'global-event-btn';
    btn.innerHTML = `<span>${cfg.btnIcon}</span><span id="globalEventBtnText">${cfg.btnTextOff}</span>`;
    btn.onclick = function () {
      isRunning = !isRunning;
      canvas.style.opacity = isRunning ? '1' : '0';
      corner.style.display = isRunning ? 'block' : 'none';
      if (lightsBar) lightsBar.style.display = isRunning ? 'flex' : 'none';
      document.getElementById('globalEventBtnText').textContent = isRunning ? cfg.btnTextOff : cfg.btnTextOn;
      if (isRunning) loop();
    };
    document.body.appendChild(btn);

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
      if (!isRunning) return;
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
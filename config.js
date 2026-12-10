// Đường dẫn Web App Google Apps Script
const API_URL = "https://script.google.com/macros/s/AKfycbxhboku5fK4jc7tGhqSkAJ48o09pOHsv6gyxN9ZgMlk-R2OScU76wK69Pje5TchSY7e7Q/exec";
(function () {
  // 1. Chặn chuột phải (Inspect / View Page Source)
  document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });

  // 2. Chặn các tổ hợp phím tắt xem/tải/copy mã nguồn
  document.addEventListener("keydown", function (e) {
    const key = e.key.toUpperCase();
    if (e.key === "F12") {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && !e.shiftKey && (key === "U" || key === "S" || key === "P")) {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey && e.shiftKey && (key === "I" || key === "J" || key === "C")) {
      e.preventDefault();
      return false;
    }
    if (e.metaKey && (key === "U" || key === "S" || (e.altKey && (key === "I" || key === "J" || key === "C")))) {
      e.preventDefault();
      return false;
    }
  });
})();

/* ---------- 관련 사이트 이동 ---------- */
const relatedSiteSelect = document.getElementById("related-site");
const relatedSiteButton = document.getElementById("related-site-go");

if (relatedSiteSelect && relatedSiteButton) {
  relatedSiteButton.addEventListener("click", () => {
    window.open(relatedSiteSelect.value, "_blank", "noopener,noreferrer");
  });
}

/* ---------- 배너 슬라이더 ---------- */
const banner = document.querySelector(".banner");

if (banner) {
  const slides = banner.querySelectorAll(".banner__slide");
  const dots = banner.querySelectorAll(".banner__dot");
  const toggle = banner.querySelector("[data-banner-toggle]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const INTERVAL = 4000;

  let current = 0;
  let timer = null;
  // 사용자가 직접 정지했는지 (hover/focus 일시정지와 구분)
  let pausedByUser = reduceMotion.matches;

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", String(active));
    });
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = null;
  };

  const start = () => {
    if (pausedByUser || timer || slides.length < 2) return;
    timer = window.setInterval(() => show(current + 1), INTERVAL);
  };

  const updateToggle = () => {
    if (!toggle) return;
    toggle.setAttribute("aria-label", pausedByUser ? "자동 넘김 시작" : "자동 넘김 정지");
    toggle.innerHTML = `<i class="fa-solid ${pausedByUser ? "fa-play" : "fa-pause"}" aria-hidden="true"></i>`;
  };

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      show(i);
      stop();
      start();
    });
  });

  toggle?.addEventListener("click", () => {
    pausedByUser = !pausedByUser;
    pausedByUser ? stop() : start();
    updateToggle();
  });

  // 마우스를 올리거나 키보드 포커스가 들어오면 잠시 멈춤 (WCAG 2.2.2)
  banner.addEventListener("mouseenter", stop);
  banner.addEventListener("mouseleave", start);
  banner.addEventListener("focusin", stop);
  banner.addEventListener("focusout", (event) => {
    if (!banner.contains(event.relatedTarget)) start();
  });

  banner.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(current + 1);
    if (event.key === "ArrowLeft") show(current - 1);
  });

  show(0);
  updateToggle();
  start();
}

/* ---------- 전체 메뉴 (태블릿 햄버거 / 모바일 카테고리) ---------- */
const menuToggles = document.querySelectorAll("[data-menu-toggle]");
const menuClosers = document.querySelectorAll("[data-menu-close]");
const backdrop = document.querySelector(".menu-backdrop");
const gnb = document.getElementById("gnb");
let lastFocused = null;

const setMenu = (open) => {
  document.body.classList.toggle("is-menu-open", open);
  menuToggles.forEach((button) => button.setAttribute("aria-expanded", String(open)));
  if (backdrop) backdrop.hidden = !open;

  if (open) {
    lastFocused = document.activeElement;
    gnb?.querySelector(".gnb__close")?.focus();
  } else {
    lastFocused?.focus();
  }
};

menuToggles.forEach((button) => {
  button.addEventListener("click", () => {
    setMenu(!document.body.classList.contains("is-menu-open"));
  });
});

menuClosers.forEach((el) => el.addEventListener("click", () => setMenu(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("is-menu-open")) {
    setMenu(false);
  }
});

// 데스크탑 폭으로 넓어지면 열린 패널 정리
window.matchMedia("(min-width: 1280px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

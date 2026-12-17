import "../scss/main.scss";

const burger = document.querySelector(".header__burger");
const nav = document.querySelector(".header__nav");
const navLinks = document.querySelectorAll(".header__link");

if (burger && nav) {
  burger.addEventListener("click", () => {
    const isOpen = burger.classList.toggle("is-open");
    nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("is-open");
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const slider = document.querySelector(".featured__slider");
  const track = document.querySelector(".featured__track");
  const container = document.querySelector(".featured .container");
  const cards = track ? track.querySelectorAll(".featured__card") : [];

  if (!slider || !track || !container || !cards.length) return;

  let isDown = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  const getMaxTranslate = () => {
    const lastCard = cards[cards.length - 1];
    const containerRect = container.getBoundingClientRect();
    const style = window.getComputedStyle(container);
    const paddingRight = parseFloat(style.paddingRight) || 0;
    const targetRightEdge = containerRect.right - paddingRight;

    const lastCardRightUnshifted = lastCard.offsetLeft + lastCard.offsetWidth;
    const maxShift = lastCardRightUnshifted - targetRightEdge;
    return maxShift > 0 ? -maxShift : 0;
  };

  // Слайдер активен только на экранах 1380px и меньше
  const isScrollable = () =>
    window.innerWidth <= 1380 && getMaxTranslate() < -5;

  const updateSliderState = () => {
    if (!isScrollable()) {
      slider.classList.add("is-static");
      currentTranslate = 0;
      track.style.transform = ""; // Полностью убираем inline-стиль transform на широких экранах
    } else {
      slider.classList.remove("is-static");
      setPosition(currentTranslate);
    }
  };

  const setPosition = (value) => {
    if (!isScrollable()) return;
    const min = getMaxTranslate();
    const max = 0;
    currentTranslate = Math.max(min, Math.min(max, value));
    track.style.transform = `translate3d(${currentTranslate}px, 0, 0)`;
  };

  const getClientX = (e) =>
    e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;

  const onStart = (e) => {
    if (!isScrollable()) return; // Не запускаем перетаскивание, если скролл не нужен
    isDown = true;
    slider.classList.add("is-dragging");
    startX = getClientX(e);
    prevTranslate = currentTranslate;
  };

  const onMove = (e) => {
    if (!isDown) return;
    if (e.type.includes("mouse")) e.preventDefault();
    const currentX = getClientX(e);
    setPosition(prevTranslate + (currentX - startX));
  };

  const onEnd = () => {
    if (!isDown) return;
    isDown = false;
    slider.classList.remove("is-dragging");
  };

  slider.addEventListener("mousedown", onStart);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onEnd);

  slider.addEventListener("touchstart", onStart, { passive: true });
  slider.addEventListener("touchmove", onMove, { passive: true });
  slider.addEventListener("touchend", onEnd);

  slider.addEventListener(
    "wheel",
    (e) => {
      if (!isScrollable()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        setPosition(currentTranslate - e.deltaX);
      }
    },
    { passive: false },
  );

  // Проверяем при загрузке и при изменении размера окна
  updateSliderState();
  window.addEventListener("resize", updateSliderState);
});

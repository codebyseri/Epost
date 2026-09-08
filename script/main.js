const relatedSiteSelect = document.getElementById("related-site");
const relatedSiteButton = document.getElementById("related-site-go");

if (relatedSiteSelect && relatedSiteButton) {
  relatedSiteButton.addEventListener("click", () => {
    window.open(relatedSiteSelect.value, "_blank", "noopener,noreferrer");
  });
}

const bannerSlides = document.querySelectorAll(".banner-slide");
const bannerIndicators = document.querySelectorAll(".banner-indicator");

if (bannerSlides.length > 0) {
  let currentSlide = 0;

  const showSlide = (slideIndex) => {
    bannerSlides.forEach((slide, index) => {
      const isActive = index === slideIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    bannerIndicators.forEach((indicator, index) => {
      const isActive = index === slideIndex;
      indicator.classList.toggle("is-active", isActive);
      indicator.setAttribute("aria-current", String(isActive));
    });
  };

  showSlide(currentSlide);

  bannerIndicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => {
      currentSlide = index;
      showSlide(currentSlide);
    });
  });

  if (bannerSlides.length > 1) {
    window.setInterval(() => {
      currentSlide = (currentSlide + 1) % bannerSlides.length;
      showSlide(currentSlide);
    }, 3000);
  }
}

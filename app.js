const { MONTHS_DATA } = window;

const monthTabsEl = document.getElementById("month-tabs");
const monthSummaryEl = document.getElementById("month-summary");
const chaptersContainerEl = document.getElementById("chapters-container");
const galleryEyebrowEl = document.getElementById("gallery-eyebrow");
const galleryTitleEl = document.getElementById("gallery-title");
const galleryFiltersEl = document.getElementById("gallery-filters");
const galleryGridEl = document.getElementById("gallery-grid");

// Lightbox elements
const lightboxEl = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxTag = document.getElementById("lightbox-tag");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxDesc = document.getElementById("lightbox-desc");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxCloseBtn = document.getElementById("lightbox-close");
const lightboxPrevBtn = document.getElementById("lightbox-prev");
const lightboxNextBtn = document.getElementById("lightbox-next");

// Default to the latest documented month (Noviembre 2026)
let activeMonthId = MONTHS_DATA[MONTHS_DATA.length - 1].id;
let activeCategory = "all";
let currentPhotos = [];
let lightboxIndex = 0;

function getActiveMonth() {
  return MONTHS_DATA.find((m) => m.id === activeMonthId) || MONTHS_DATA[0];
}

function getAllMonthPhotos(month) {
  return month.chapters.flatMap((chapter) =>
    chapter.photos.map((photo) => ({
      ...photo,
      chapterTag: chapter.tag,
      chapterTitle: chapter.title
    }))
  );
}

function renderMonthTabs() {
  const tabsHtml = MONTHS_DATA.map((month) => {
    const isActive = month.id === activeMonthId;
    return `
      <button
        class="month-tab ${isActive ? "active" : ""}"
        data-month="${month.id}"
        role="tab"
        aria-selected="${isActive}"
      >
        ${month.label}
      </button>
    `;
  }).join("");

  const upcomingHtml = `
    <button class="month-tab upcoming" disabled title="Próxima entrega de fotografías">
      Enero 2027 · Próximamente
    </button>
  `;

  monthTabsEl.innerHTML = tabsHtml + upcomingHtml;

  monthTabsEl.querySelectorAll(".month-tab[data-month]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeMonthId = btn.dataset.month;
      activeCategory = "all";
      renderAll();
    });
  });
}

function renderTimeline() {
  const month = getActiveMonth();

  monthSummaryEl.innerHTML = `
    <div class="summary-label">${month.label} · ${month.status}</div>
    <p>${month.summary}</p>
  `;

  chaptersContainerEl.innerHTML = month.chapters
    .map((chapter, idx) => {
      const photosHtml = chapter.photos
        .map(
          (photo) => `
          <figure class="chapter-photo" data-src="${photo.src}">
            <img src="${photo.src}" alt="${photo.title}" loading="lazy" />
            <figcaption>
              <strong>${photo.title}</strong>
              <span>${photo.caption}</span>
            </figcaption>
          </figure>
        `
        )
        .join("");

      return `
        <article class="chapter-card">
          <div class="chapter-meta">
            <span class="chapter-index">0${idx + 1}</span>
            <div>
              <span class="chapter-tag">${chapter.tag}</span>
              <h3>${chapter.title}</h3>
              <p>${chapter.description}</p>
            </div>
          </div>
          <div class="chapter-photos grid-cols-${Math.min(chapter.photos.length, 4)}">
            ${photosHtml}
          </div>
        </article>
      `;
    })
    .join("");

  chaptersContainerEl.querySelectorAll(".chapter-photo").forEach((el) => {
    el.addEventListener("click", () => {
      const allPhotos = getAllMonthPhotos(month);
      const src = el.dataset.src;
      const foundIndex = allPhotos.findIndex((p) => p.src === src);
      openLightbox(allPhotos, foundIndex >= 0 ? foundIndex : 0);
    });
  });
}

function renderGalleryHeader() {
  const month = getActiveMonth();
  const monthIdx = MONTHS_DATA.findIndex((m) => m.id === month.id) + 1;
  galleryEyebrowEl.textContent = `ARCHIVO VISUAL · MES 0${monthIdx}`;
  galleryTitleEl.textContent = `Galería de ${month.label}`;
}

function renderGalleryFilters() {
  const month = getActiveMonth();
  const allPhotos = getAllMonthPhotos(month);

  galleryFiltersEl.innerHTML = month.categories
    .map((cat) => {
      const count =
        cat.id === "all"
          ? allPhotos.length
          : allPhotos.filter((p) => p.category === cat.id).length;
      const isActive = activeCategory === cat.id;

      return `
      <button
        class="filter-pill ${isActive ? "active" : ""}"
        data-category="${cat.id}"
      >
        ${cat.label} <span class="count">${count}</span>
      </button>
    `;
    })
    .join("");

  galleryFiltersEl.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      renderGalleryFilters();
      renderGalleryGrid();
    });
  });
}

function renderGalleryGrid() {
  const month = getActiveMonth();
  const allPhotos = getAllMonthPhotos(month);
  const filtered =
    activeCategory === "all"
      ? allPhotos
      : allPhotos.filter((p) => p.category === activeCategory);

  galleryGridEl.innerHTML = filtered
    .map(
      (photo, index) => `
      <figure class="gallery-item" data-index="${index}">
        <div class="gallery-img-wrap">
          <img src="${photo.src}" alt="${photo.title}" loading="lazy" />
          <span class="gallery-badge">${photo.chapterTag}</span>
        </div>
        <figcaption>
          <strong>${photo.title}</strong>
          <span>${photo.caption}</span>
        </figcaption>
      </figure>
    `
    )
    .join("");

  galleryGridEl.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const idx = Number(item.dataset.index);
      openLightbox(filtered, idx);
    });
  });
}

function openLightbox(photos, index) {
  currentPhotos = photos;
  lightboxIndex = index;
  updateLightboxView();
  lightboxEl.classList.add("open");
  lightboxEl.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightboxEl.classList.remove("open");
  lightboxEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateLightboxView() {
  const photo = currentPhotos[lightboxIndex];
  if (!photo) return;
  lightboxImg.src = photo.src;
  lightboxImg.alt = photo.title;
  lightboxTag.textContent = photo.chapterTag || getActiveMonth().label;
  lightboxTitle.textContent = photo.title;
  lightboxDesc.textContent = photo.caption;
  lightboxCounter.textContent = `${lightboxIndex + 1} / ${currentPhotos.length}`;
}

function stepLightbox(delta) {
  if (!currentPhotos.length) return;
  lightboxIndex = (lightboxIndex + delta + currentPhotos.length) % currentPhotos.length;
  updateLightboxView();
}

lightboxCloseBtn.addEventListener("click", closeLightbox);
lightboxPrevBtn.addEventListener("click", () => stepLightbox(-1));
lightboxNextBtn.addEventListener("click", () => stepLightbox(1));

lightboxEl.addEventListener("click", (e) => {
  if (e.target === lightboxEl) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightboxEl.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") stepLightbox(-1);
  if (e.key === "ArrowRight") stepLightbox(1);
});

let touchStartX = 0;
lightboxEl.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.changedTouches[0].clientX;
  },
  { passive: true }
);

lightboxEl.addEventListener(
  "touchend",
  (e) => {
    if (!lightboxEl.classList.contains("open")) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 45) {
      stepLightbox(deltaX < 0 ? 1 : -1);
    }
  },
  { passive: true }
);

function renderAll() {
  renderMonthTabs();
  renderTimeline();
  renderGalleryHeader();
  renderGalleryFilters();
  renderGalleryGrid();
}

function setupAlmudevarLightbox() {
  const almudevarCards = Array.from(document.querySelectorAll(".almudevar-photo"));
  if (!almudevarCards.length) return;

  const almudevarPhotos = almudevarCards.map((card) => {
    const img = card.querySelector("img");
    return {
      src: img.getAttribute("src"),
      title: card.dataset.title || img.alt,
      caption: card.dataset.caption || "",
      chapterTag: card.dataset.tag || "Almudévar"
    };
  });

  almudevarCards.forEach((card, idx) => {
    card.addEventListener("click", () => openLightbox(almudevarPhotos, idx));
  });
}

// Initialize
renderAll();
setupAlmudevarLightbox();

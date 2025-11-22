const gallery = document.getElementById("gallery");
const addPhotoBtn = document.getElementById("addPhoto");
const photoInput = document.getElementById("photoInput");
const modal = document.getElementById("detailModal");
const modalClose = document.getElementById("modalClose");
const modalImage = document.getElementById("modalImage");
const captionInput = document.getElementById("captionInput");
const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");
const commentList = document.getElementById("commentList");
const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");

const IMAGE_COUNT = 10;
const STEP_X_VW = 14; // translateX step based on offset
const BASE_Z = 200;
const Z_STEP = 150;
const SCALE_STEP = 0.08;
const OPACITY_STEP = 0.18;
const MIN_SCALE = 0.7;
const MIN_OPACITY = 0.25;
const SWIPE_THRESHOLD = 60;

const state = {
  current: 1,
  cards: [],
  photos: [],
  selectedPhotoIndex: null
};

const seeds = Array.from({ length: IMAGE_COUNT }, (_, index) => `picsum-${Date.now()}-${index}`);

function buildItems() {
  const items = [{ type: "upload" }];
  state.photos.forEach((photo, idx) => items.push({ type: "photo", photoIndex: idx, photo }));
  return items;
}

function createCards() {
  const items = buildItems();
  gallery.innerHTML = "";
  state.cards = [];

  items.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.index = index.toString();

    if (item.type === "upload") {
      card.classList.add("card--upload");
      const icon = document.createElement("div");
      icon.textContent = "⬆";
      icon.style.fontSize = "24px";
      const text = document.createElement("div");
      text.className = "upload-call";
      text.innerHTML = "<strong>写真を追加</strong>タップまたはドロップ";
      card.appendChild(icon);
      card.appendChild(text);
      card.addEventListener("click", handleAddPhotoClick);
    } else {
      card.dataset.photoIndex = item.photoIndex.toString();
      const img = document.createElement("img");
      img.src = item.photo.url;
      img.alt = item.photo.caption || `投稿写真 ${index}`;
      img.draggable = false;
      const overlay = document.createElement("div");
      overlay.className = "card__overlay";
      const caption = document.createElement("div");
      caption.className = "card__caption";
      caption.textContent = item.photo.caption || "キャプションなし";
      const meta = document.createElement("div");
      meta.className = "card__meta";
      meta.innerHTML = `♡ ${item.photo.likes} ・ 💬 ${item.photo.comments.length}`;
      overlay.appendChild(caption);
      overlay.appendChild(meta);
      card.appendChild(img);
      card.appendChild(overlay);
      card.addEventListener("click", handleCardClick);
    }

    gallery.appendChild(card);
    state.cards.push(card);
  });

  if (!state.cards.length) return;
  const maxIndex = state.cards.length - 1;
  if (state.current < 0 || state.current > maxIndex) {
    state.current = Math.min(1, maxIndex); // default to first photo slot if exists
  }
  layout();
}

function layout() {
  state.cards.forEach((card, index) => {
    const offset = index - state.current;
    const translateX = offset * STEP_X_VW;
    const translateZ = BASE_Z - Z_STEP * Math.abs(offset);
    const scale = Math.max(MIN_SCALE, 1 - Math.abs(offset) * SCALE_STEP);
    const opacity = Math.max(MIN_OPACITY, 1 - Math.abs(offset) * OPACITY_STEP);
    const zIndex = 100 - Math.abs(offset);

    card.style.zIndex = zIndex.toString();
    card.style.opacity = opacity.toFixed(2);
    card.style.transform = `translate3d(-50%, -50%, ${translateZ}px) translateX(${translateX}vw) scale(${scale})`;
  });
}

function goTo(index) {
  const clamped = Math.max(0, Math.min(index, state.cards.length - 1));
  if (clamped === state.current) return;
  state.current = clamped;
  layout();
}

function next() {
  goTo(state.current + 1);
}

function prev() {
  goTo(state.current - 1);
}

function handleWheel(event) {
  event.preventDefault();
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (delta > 0) {
    next();
  } else if (delta < 0) {
    prev();
  }
}

let dragStartX = 0;
let dragging = false;
let consumed = false;

function pointerDown(x) {
  dragging = true;
  consumed = false;
  dragStartX = x;
}

function pointerMove(x) {
  if (!dragging) return;
  const delta = x - dragStartX;
  if (Math.abs(delta) > SWIPE_THRESHOLD && !consumed) {
    consumed = true;
    delta < 0 ? next() : prev();
  }
}

function pointerUp() {
  dragging = false;
  dragStartX = 0;
}

function handleMouseDown(event) {
  event.preventDefault();
  pointerDown(event.clientX);
}

function handleMouseMove(event) {
  pointerMove(event.clientX);
}

function handleTouchStart(event) {
  if (!event.touches.length) return;
  pointerDown(event.touches[0].clientX);
  event.preventDefault();
}

function handleTouchMove(event) {
  if (!event.touches.length) return;
  pointerMove(event.touches[0].clientX);
  event.preventDefault();
}

function handleCardClick(event) {
  const target = event.currentTarget;
  const photoIndex = Number(target.dataset.photoIndex);
  if (Number.isNaN(photoIndex)) {
    handleAddPhotoClick();
    return;
  }
  const itemsIndex = Number(target.dataset.index);
  goTo(itemsIndex);
  openModal(photoIndex);
}

function handleAddPhotoClick() {
  photoInput.click();
}

function handlePhotoInput(event) {
  const files = [...event.target.files].filter((file) => file.type.startsWith("image/"));
  addFiles(files);
  photoInput.value = "";
}

function addFiles(files) {
  if (!files.length) return;

  Promise.all(
    files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(file);
        })
    )
  )
    .then((dataUrls) => {
      const newPhotos = dataUrls.map((url, idx) => ({
        url,
        caption: files[idx]?.name || "",
        likes: 0,
        comments: []
      }));
      state.photos = newPhotos.concat(state.photos);
      state.current = Math.min(1, state.photos.length); // keep first photo in view
      createCards();
    })
    .catch(() => {});
}

function openModal(photoIndex) {
  const photo = state.photos[photoIndex];
  if (!photo) return;
  state.selectedPhotoIndex = photoIndex;
  modalImage.src = photo.url;
  captionInput.value = photo.caption || "";
  likeCount.textContent = photo.likes;
  renderComments(photo);
  modal.showModal();
}

function closeModal() {
  state.selectedPhotoIndex = null;
  modal.close();
}

function renderComments(photo) {
  commentList.innerHTML = "";
  photo.comments.forEach((c) => {
    const li = document.createElement("li");
    li.textContent = c;
    commentList.appendChild(li);
  });
}

function handleLike() {
  if (state.selectedPhotoIndex === null) return;
  const photo = state.photos[state.selectedPhotoIndex];
  photo.likes += 1;
  likeCount.textContent = photo.likes;
  createCards();
}

function handleCaptionInput() {
  if (state.selectedPhotoIndex === null) return;
  const photo = state.photos[state.selectedPhotoIndex];
  photo.caption = captionInput.value.trim();
  createCards();
}

function handleCommentSubmit(event) {
  event.preventDefault();
  if (state.selectedPhotoIndex === null) return;
  const text = commentInput.value.trim();
  if (!text) return;
  const photo = state.photos[state.selectedPhotoIndex];
  photo.comments.push(text);
  commentInput.value = "";
  renderComments(photo);
  createCards();
}

function bindEvents() {
  gallery.addEventListener("wheel", handleWheel, { passive: false });
  gallery.addEventListener("mousedown", handleMouseDown);
  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", pointerUp);

  gallery.addEventListener("touchstart", handleTouchStart, { passive: false });
  gallery.addEventListener("touchmove", handleTouchMove, { passive: false });
  gallery.addEventListener("touchend", pointerUp);
  gallery.addEventListener("touchcancel", pointerUp);
  if (addPhotoBtn) addPhotoBtn.addEventListener("click", handleAddPhotoClick);
  if (photoInput) photoInput.addEventListener("change", handlePhotoInput);
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", (e) => {
    const rect = modal.querySelector(".modal__content")?.getBoundingClientRect();
    if (!rect) return;
    const { clientX: x, clientY: y } = e;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      closeModal();
    }
  });
  if (likeBtn) likeBtn.addEventListener("click", handleLike);
  if (captionInput) captionInput.addEventListener("input", handleCaptionInput);
  if (commentForm) commentForm.addEventListener("submit", handleCommentSubmit);
}

state.photos = seeds.map((seed, idx) => ({
  url: `https://picsum.photos/seed/${seed}/900/1600`,
  caption: `サンプル ${idx + 1}`,
  likes: 0,
  comments: []
}));
createCards();
bindEvents();

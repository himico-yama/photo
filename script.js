const sliderTrack = document.getElementById("sliderTrack");
const sliderViewport = document.querySelector(".slider__viewport");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pillBar = document.getElementById("pillBar");
const detailModal = document.getElementById("detailModal");
const modalImage = document.getElementById("modalImage");
const modalCaption = document.getElementById("modalCaption");
const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");
const commentList = document.getElementById("commentList");
const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");
const closeModal = document.getElementById("closeModal");
const cardTemplate = document.getElementById("cardTemplate");
const fileInput = document.getElementById("fileInput");
const captionInput = document.getElementById("captionInput");
const uploadForm = document.getElementById("uploadForm");
const dropzone = document.getElementById("dropzone");
const scrollToFeed = document.getElementById("scrollToFeed");
const openUploader = document.getElementById("openUploader");
const selectedInfo = document.getElementById("selectedInfo");
const cameraInput = document.getElementById("cameraInput");
const cameraBtn = document.getElementById("cameraBtn");

const makeId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `id-${Math.random().toString(16).slice(2)}`;

const state = {
  photos: [
    {
      id: makeId(),
      url: "https://images.unsplash.com/photo-1523419400524-223f0c1c744e?auto=format&fit=crop&w=800&q=80",
      caption: "夕暮れの波にカメラを向けて",
      likes: 12,
      comments: ["海風が気持ちよさそう！", "色味が最高ですね"]
    },
    {
      id: makeId(),
      url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
      caption: "仲間とのキャンプ。焚き火が最高のBGM",
      likes: 19,
      comments: ["あたたかそう", "キャンプ行きたい！"]
    },
    {
      id: makeId(),
      url: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=800&q=80",
      caption: "街のルーフトップで見つけた光の層",
      likes: 9,
      comments: ["この光の帯きれい", "雰囲気が映画みたい"]
    },
    {
      id: makeId(),
      url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
      caption: "森の小道、音がふっと消える瞬間",
      likes: 7,
      comments: ["深呼吸したくなる", "ここ行ってみたい！"]
    }
  ],
  currentIndex: 0,
  selectedId: null,
  selectedFiles: []
};

function renderSlider() {
  sliderTrack.innerHTML = "";

  state.photos.forEach((photo, index) => {
    const card = cardTemplate.content.cloneNode(true);
    const img = card.querySelector(".card__image");
    const caption = card.querySelector(".caption");
    const action = card.querySelector(".card__action");
    const likeBadge = card.querySelector(".like-count");
    const commentBadge = card.querySelector(".comment-count");

    img.src = photo.url;
    img.loading = "lazy";
    caption.textContent = photo.caption || "キャプション未入力";
    likeBadge.textContent = photo.likes;
    commentBadge.textContent = photo.comments.length;

    const openDetail = () => openModal(photo.id);
    action.addEventListener("click", openDetail);
    img.addEventListener("click", openDetail);

    sliderTrack.appendChild(card);
  });

  renderPills();
  updateSliderTransform();
}

function renderPills() {
  pillBar.innerHTML = "";
  state.photos.forEach((_, index) => {
    const pill = document.createElement("button");
    pill.className = "pill";
    pill.textContent = index + 1;
    pill.addEventListener("click", () => goTo(index));
    if (state.currentIndex === index) {
      pill.classList.add("pill--active");
    }
    pillBar.appendChild(pill);
  });
}

function updateSliderTransform() {
  const card = sliderTrack.querySelector(".card");
  if (!card) return;
  const cardWidth = card.getBoundingClientRect().width + 16; // gap
  sliderTrack.style.transform = `translateX(calc(${-state.currentIndex * cardWidth}px))`;
  clampNavButtons();
}

function clampNavButtons() {
  prevBtn.disabled = state.currentIndex === 0;
  nextBtn.disabled = state.currentIndex >= state.photos.length - 1;
}

function next() {
  state.currentIndex = Math.min(state.currentIndex + 1, state.photos.length - 1);
  updateSliderTransform();
  highlightPills();
}

function prev() {
  state.currentIndex = Math.max(state.currentIndex - 1, 0);
  updateSliderTransform();
  highlightPills();
}

function goTo(index) {
  state.currentIndex = Math.max(0, Math.min(index, state.photos.length - 1));
  updateSliderTransform();
  highlightPills();
}

function highlightPills() {
  [...pillBar.children].forEach((pill, index) => {
    pill.classList.toggle("pill--active", index === state.currentIndex);
  });
}

function openModal(photoId) {
  const photo = state.photos.find((p) => p.id === photoId);
  if (!photo) return;
  state.selectedId = photoId;
  modalImage.src = photo.url;
  modalCaption.textContent = photo.caption || "キャプション未入力";
  likeCount.textContent = photo.likes;
  commentList.innerHTML = "";
  photo.comments.forEach((c) => {
    const li = document.createElement("li");
    li.textContent = c;
    commentList.appendChild(li);
  });
  detailModal.showModal();
}

function closeModalDialog() {
  state.selectedId = null;
  detailModal.close();
}

function likeSelected() {
  const photo = state.photos.find((p) => p.id === state.selectedId);
  if (!photo) return;
  photo.likes += 1;
  likeCount.textContent = photo.likes;
  renderSlider();
}

function addComment(e) {
  e.preventDefault();
  const text = commentInput.value.trim();
  if (!text) return;
  const photo = state.photos.find((p) => p.id === state.selectedId);
  if (!photo) return;
  photo.comments.push(text);
  commentInput.value = "";
  openModal(photo.id);
  renderSlider();
}

function handleUpload(e) {
  e.preventDefault();
  const filesFromInput = [...fileInput.files].filter((file) => file.type.startsWith("image/"));
  const filesFromState = state.selectedFiles.filter((file) => file.type.startsWith("image/"));
  const files = filesFromState.length ? filesFromState : filesFromInput;
  if (!files.length) {
    toast("画像ファイルを選択してください");
    return;
  }
  const caption = captionInput.value.trim();
  const readers = files.map(
    (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (evt) => resolve({ name: file.name, data: evt.target.result });
        reader.readAsDataURL(file);
      })
  );

  Promise.all(readers).then((images) => {
    images.forEach((img, idx) => {
      state.photos.unshift({
        id: makeId(),
        url: img.data,
        caption: caption || `${img.name} のアップロード`,
        likes: 0,
        comments: []
      });
    });
    state.currentIndex = 0;
    renderSlider();
    toast(`${images.length}枚アップロードしました`);
    uploadForm.reset();
    state.selectedFiles = [];
    updateSelectedInfo();
    fileInput.value = "";
  });
}

function toast(message) {
  let toastEl = document.querySelector(".toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
}

function setupDragAndDrop() {
  ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => event.preventDefault());
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, () => dropzone.classList.add("is-hover"));
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, () => dropzone.classList.remove("is-hover"));
  });

  dropzone.addEventListener("drop", (event) => {
    const files = [...event.dataTransfer.files].filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    state.selectedFiles = files;
    updateSelectedInfo();
    toast(`${files.length}枚を選択しました`);
  });

  dropzone.addEventListener("click", () => fileInput.click());
}

function handleFileSelection(event) {
  const files = [...event.target.files].filter((file) => file.type.startsWith("image/"));
  if (!files.length) {
    state.selectedFiles = [];
    updateSelectedInfo();
    toast("画像ファイルを選択してください");
    return;
  }
  state.selectedFiles = files;
  toast(`${state.selectedFiles.length}枚を選択しました`);
  updateSelectedInfo();
}

function openFilePicker() {
  fileInput.click();
}

function openCameraPicker() {
  if (!cameraInput) return openFilePicker();
  cameraInput.click();
}

function updateSelectedInfo() {
  const files = state.selectedFiles.length ? state.selectedFiles : [...fileInput.files];
  if (!files.length) {
    selectedInfo.textContent = "選択された画像はありません";
    return;
  }
  const names = files.map((f) => f.name).join(", ");
  selectedInfo.textContent = `${files.length}枚選択: ${names}`;
}

function setupSwipe() {
  let startX = 0;
  let deltaX = 0;
  const threshold = 40;

  sliderViewport.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    deltaX = 0;
  });

  sliderViewport.addEventListener("pointermove", (e) => {
    if (!startX) return;
    deltaX = e.clientX - startX;
  });

  sliderViewport.addEventListener("pointerup", () => {
    if (Math.abs(deltaX) > threshold) {
      deltaX < 0 ? next() : prev();
    }
    startX = 0;
  });

  sliderViewport.addEventListener("touchstart", () => (startX = 0)); // reset if touchend cancels
}

prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);
closeModal.addEventListener("click", closeModalDialog);
likeBtn.addEventListener("click", likeSelected);
commentForm.addEventListener("submit", addComment);
uploadForm.addEventListener("submit", handleUpload);
scrollToFeed.addEventListener("click", () => document.getElementById("feed").scrollIntoView({ behavior: "smooth" }));
openUploader.addEventListener("click", () => {
  document.getElementById("uploader").scrollIntoView({ behavior: "smooth" });
});
fileInput.addEventListener("change", handleFileSelection);
if (cameraInput) {
  cameraInput.addEventListener("change", handleFileSelection);
}
if (cameraBtn) {
  cameraBtn.addEventListener("click", openCameraPicker);
}

setupDragAndDrop();
setupSwipe();
renderPills();
renderSlider();
clampNavButtons();
updateSelectedInfo();

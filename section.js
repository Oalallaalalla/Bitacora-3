import { db, doc, onSnapshot } from "./firebase-config.js";

const validCredential = "AUTONOMA";
let sectionId = getSectionId();
let unsubscribeSection = null;

const detailLoginPage = document.getElementById("detailLoginPage");
const detailPage = document.getElementById("detailPage");
const detailLoginForm = document.getElementById("detailLoginForm");
const detailUsername = document.getElementById("detailUsername");
const detailPassword = document.getElementById("detailPassword");
const detailMessage = document.getElementById("detailMessage");
const detailHeaderTitle = document.getElementById("detailHeaderTitle");
const detailBadge = document.getElementById("detailBadge");
const detailTitle = document.getElementById("detailTitle");
const detailIntro = document.getElementById("detailIntro");
const detailImage = document.getElementById("detailImage");
const detailLearning = document.getElementById("detailLearning");
const detailSummary = document.getElementById("detailSummary");
const detailBody = document.getElementById("detailBody");
const detailEvidence = document.getElementById("detailEvidence");
const detailResource = document.getElementById("detailResource");
const detailVideo = document.getElementById("detailVideo");

function getSectionId() {
  const params = new URLSearchParams(window.location.search);
  const hashId = Number(window.location.hash.replace("#", ""));
  return Math.min(16, Math.max(1, Number(params.get("id")) || hashId || 1));
}

function setPageTitle() {
  document.title = `Seccion ${sectionId} - Bitacora Autonoma`;
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function textOrPending(text) {
  return escapeHtml(text || "Pendiente de publicar.");
}

function getYouTubeId(url) {
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.replace("/", "").split("?")[0];
    }
    if (parsedUrl.pathname.includes("/shorts/")) {
      return parsedUrl.pathname.split("/shorts/")[1].split("/")[0];
    }
    if (parsedUrl.pathname.includes("/embed/")) {
      return parsedUrl.pathname.split("/embed/")[1].split("/")[0];
    }
    return parsedUrl.searchParams.get("v");
  } catch {
    return "";
  }
}

function showDetailPage() {
  detailLoginPage.classList.add("hidden");
  detailPage.classList.remove("hidden");
  setPageTitle();
  startSectionListener();
}

function renderSection(section) {
  const title = `Seccion ${sectionId}`;
  detailHeaderTitle.textContent = title;
  detailBadge.textContent = title;
  detailTitle.textContent = title;
  detailIntro.textContent = section.summary || "Contenido pendiente de publicar.";
  detailLearning.innerHTML = textOrPending(section.learningResult);
  detailSummary.innerHTML = textOrPending(section.summary);
  detailBody.innerHTML = textOrPending(section.detail);
  detailEvidence.innerHTML = textOrPending(section.evidence);

  if (section.resourceLink) {
    const link = escapeHtml(section.resourceLink);
    detailResource.innerHTML = `<a class="entry-link" href="${link}" target="_blank" rel="noopener">Abrir recurso de apoyo</a>`;
  } else {
    detailResource.textContent = "Pendiente de publicar.";
  }

  const youtubeId = getYouTubeId(section.youtubeLink || "");
  if (youtubeId) {
    detailVideo.className = "youtube-frame";
    detailVideo.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${escapeHtml(youtubeId)}"
        title="Video de YouTube de la seccion ${sectionId}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
  } else {
    detailVideo.className = "youtube-empty";
    detailVideo.textContent = "Pendiente de publicar.";
  }

  if (section.image) {
    detailImage.className = "detail-image";
    detailImage.innerHTML = `<img src="${section.image}" alt="Imagen de la seccion ${sectionId}">`;
  } else {
    detailImage.className = "detail-image empty";
    detailImage.textContent = "Sin imagen publicada";
  }
}

function startSectionListener() {
  if (unsubscribeSection) unsubscribeSection();
  setPageTitle();
  renderSection({});
  unsubscribeSection = onSnapshot(doc(db, "sections", String(sectionId)), (snapshot) => {
    renderSection(snapshot.exists() ? snapshot.data() : {});
  }, (error) => {
    console.error(error);
    detailIntro.textContent = "No se pudo cargar la seccion. Revisa la conexion con Firestore.";
  });
}

detailLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (detailUsername.value.trim() === validCredential && detailPassword.value.trim() === validCredential) {
    sessionStorage.setItem("autonoma_viewer_auth", "true");
    detailLoginForm.reset();
    detailMessage.textContent = "";
    showDetailPage();
    return;
  }

  detailMessage.textContent = "Usuario o contrasena incorrectos.";
  detailMessage.className = "message error";
});

if (sessionStorage.getItem("autonoma_viewer_auth") === "true") {
  showDetailPage();
} else {
  setPageTitle();
  detailLoginPage.classList.remove("hidden");
}

window.addEventListener("hashchange", () => {
  sectionId = getSectionId();
  if (!detailPage.classList.contains("hidden")) {
    startSectionListener();
  } else {
    setPageTitle();
  }
});

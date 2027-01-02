import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  isSupabaseConfigured,
} from "./supabase-config.js";

const box = document.getElementById("dynamic-portfolio-box");
const status = document.getElementById("portfolio-status");
const filterButtons = [...document.querySelectorAll(".filter-button-group button[data-filter]")];
const activeBackground = document.querySelector(".filter-button-group .active-bg");

const modal = {
  image: document.getElementById("project-modal-image"),
  category: document.getElementById("project-modal-category"),
  title: document.getElementById("project-modal-title"),
  description: document.getElementById("project-modal-description"),
  fullDescription: document.getElementById("project-modal-full-description"),
  links: document.getElementById("project-modal-links"),
};

const CATEGORY_LABELS = {
  apps: "App",
  "ai-content": "AI Content",
  "ai-agents": "AI Agent",
  games: "Game",
};

// Shown when Supabase is paused/empty so portfolio kabhi khaali na lage.
// Admin se projects add hote hi ye automatically replace ho jayenge.
const FALLBACK_PROJECTS = [
  { id: "fb-beyou365", title: "BeYou365", category: "apps", short_description: "Wellness platform app for health, fitness and daily well-being routines.", description: "A wellness platform application that helps users manage their health, fitness and daily well-being routines with a smooth and user-friendly experience.", image_url: "assets/img/portfolio/1.jpg", android_url: "https://play.google.com/store/apps/details?id=com.beyou365app.beyou365_customer", ios_url: "https://apps.apple.com/ca/app/beyou365/id6752791387", demo_url: "", video_url: "" },
  { id: "fb-beyou365-partner", title: "BeYou365 Partner", category: "apps", short_description: "Partner app for service providers to manage services, bookings and customers.", description: "A partner application for service providers to manage their services, bookings and customers on the BeYou365 platform.", image_url: "assets/img/portfolio/2.jpg", android_url: "https://play.google.com/store/apps/details?id=com.partnerbeyou365.partner_beyou365", ios_url: "https://apps.apple.com/ca/app/beyou365-partner/id6786178213", demo_url: "", video_url: "" },
  { id: "fb-kluk", title: "Kluk App", category: "apps", short_description: "Style-aware clothing management with AI assistance.", description: "Style-aware clothing management with AI assistance and consumer-friendly interaction flow.", image_url: "assets/img/portfolio/3.jpg", android_url: "https://play.google.com/store/apps/details?id=com.victor.cluq", ios_url: "https://apps.apple.com/us/app/kluk-your-clothes-with-ai/id6752724286", demo_url: "", video_url: "" },
  { id: "fb-daiary", title: "Daiary Book App", category: "apps", short_description: "AI book creation app with voice recording and printed book options.", description: "A book creation app that leverages AI for voice recording, allows users to add images, and provides options for printing books.", image_url: "assets/img/portfolio/4.jpg", android_url: "https://play.google.com/store/apps/details?id=com.victor.dairy", ios_url: "https://apps.apple.com/us/app/daiary-your-book-with-ai/id6475233413", demo_url: "", video_url: "" },
  { id: "fb-chatgenius", title: "Chat Genius", category: "apps", short_description: "AI-powered chat app with custom image generation.", description: "An AI-powered chat application that enables seamless conversations and generates custom images, providing creative experience for users.", image_url: "assets/img/portfolio/1.jpg", android_url: "https://play.google.com/store/apps/details?id=com.th.chatgth", ios_url: "", demo_url: "", video_url: "" },
  { id: "fb-ugc", title: "AI UGC Ads & TikTok Content", category: "ai-content", short_description: "AI UGC-style short ads and product promotional videos for brands.", description: "AI UGC ads, product promotional videos and TikTok automation content with hooks, scripts, AI voiceovers, captions and clear calls to action for TikTok, Instagram Reels and YouTube Shorts.", image_url: "assets/img/portfolio/2.jpg", android_url: "", ios_url: "", demo_url: "", video_url: "" },
];

const EMPTY_LABELS = {
  apps: "No app projects have been published yet.",
  "ai-content": "No AI content projects have been published yet.",
  "ai-agents": "No AI agent projects have been published yet.",
  games: "No game projects have been published yet.",
};

const MAX_VISIBLE_PROJECTS = document.body.dataset.showAllProjects === "true" ? 200 : 6;
let projects = [];
let activeFilter = "*";

function escapeHTML(value = "") {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#039;",
    '"': "&quot;",
  })[char]);
}

function safeUrl(value = "") {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch (_) {
    return "";
  }
}

function visibleProjects() {
  const filtered = activeFilter === "*"
    ? projects
    : projects.filter((project) => `.${project.category}` === activeFilter);

  return filtered.slice(0, MAX_VISIBLE_PROJECTS);
}

function projectCard(project) {
  const image = safeUrl(project.image_url) || "assets/img/portfolio/1.jpg";
  return `
    <article
      class="portfolio-item ${escapeHTML(project.category)}"
      data-project-id="${escapeHTML(project.id)}"
      role="button"
      tabindex="0"
      aria-label="Open ${escapeHTML(project.title)} project details"
    >
      <div class="image-box">
        <img alt="${escapeHTML(project.title)} project preview" loading="lazy" src="${escapeHTML(image)}"/>
      </div>
      <div class="content-box">
        <span class="project-card-category">${escapeHTML(CATEGORY_LABELS[project.category] || project.category)}</span>
        <h3 class="portfolio-title">${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.short_description || "View project details")}</p>
        <span class="project-card-action" aria-hidden="true"><i class="fa-solid fa-arrow-up-right-from-square"></i></span>
      </div>
    </article>`;
}

function updateFilterBackground(button) {
  if (!activeBackground || !button) return;
  requestAnimationFrame(() => {
    activeBackground.style.left = `${button.offsetLeft}px`;
    activeBackground.style.width = `${button.offsetWidth}px`;
  });
}

function renderProjects() {
  const visible = visibleProjects();

  if (!visible.length) {
    box.innerHTML = "";
    status.textContent = !isSupabaseConfigured
      ? "Connect Supabase to display dynamic projects."
      : activeFilter === "*"
        ? "Projects are being prepared. Please check back soon."
        : EMPTY_LABELS[activeFilter.slice(1)] || "No projects found in this category.";
    status.hidden = false;
    return;
  }

  status.hidden = true;
  box.innerHTML = visible.map(projectCard).join("");

  box.querySelectorAll(".portfolio-item").forEach((card) => {
    const open = () => openProject(card.dataset.projectId);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

function buttonLink(url, label, iconClass) {
  const safe = safeUrl(url);
  if (!safe) return "";
  return `<a class="btn tj-btn-primary project-link-btn" href="${escapeHTML(safe)}" rel="noopener noreferrer" target="_blank"><i class="${iconClass}"></i> ${escapeHTML(label)}</a>`;
}

function videoEmbedUrl(value = "") {
  const safe = safeUrl(value);
  if (!safe) return "";
  try {
    const url = new URL(safe);
    if (url.pathname.endsWith(".mp4")) return safe;
    if (url.hostname.includes("youtube.com")) {
      const id = url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (url.hostname === "youtu.be") return `https://www.youtube.com/embed/${url.pathname.slice(1)}`;
    if (url.hostname.includes("vimeo.com")) return `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean).pop()}`;
    if (url.hostname.includes("tiktok.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.tiktok.com/embed/v2/${id}` : "";
    }
  } catch (_) {}
  return "";
}

function openProject(id) {
  const project = projects.find((item) => String(item.id) === String(id));
  if (!project) return;

  const heroBox = document.querySelector(".dynamic-project-hero");
  const embed = videoEmbedUrl(project.video_url);
  if (embed) {
    heroBox.innerHTML = embed.endsWith(".mp4")
      ? `<video controls playsinline preload="metadata" style="width:100%;height:100%;object-fit:contain;background:#000" src="${escapeHTML(embed)}"></video>`
      : `<iframe src="${escapeHTML(embed)}" style="width:100%;aspect-ratio:16/9;border:0" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${escapeHTML(project.title)} video"></iframe>`;
  } else {
    heroBox.innerHTML = '<img alt="Project preview" id="project-modal-image" src="assets/img/portfolio/1.jpg"/>';
    const img = document.getElementById("project-modal-image");
    img.src = safeUrl(project.image_url) || "assets/img/portfolio/1.jpg";
    img.alt = `${project.title} project preview`;
  }
  modal.category.textContent = CATEGORY_LABELS[project.category] || project.category;
  modal.title.textContent = project.title;
  modal.description.textContent = project.short_description || "";
  modal.fullDescription.textContent = project.description || project.short_description || "Project details coming soon.";
  modal.links.innerHTML = [
    buttonLink(project.android_url, "Android", "fa-brands fa-google-play"),
    buttonLink(project.ios_url, "iOS", "fa-brands fa-apple"),
    buttonLink(
      project.demo_url,
      project.category === "ai-agents" ? "View Agent" : "Project Link",
      "fa-solid fa-arrow-up-right-from-square"
    ),
    buttonLink(project.video_url, "Watch Video", "fa-solid fa-play"),
  ].filter(Boolean).join("");

  if (window.jQuery?.magnificPopup) {
    window.jQuery.magnificPopup.open({
      items: { src: "#portfolio-wrapper", type: "inline" },
      fixedContentPos: false,
      fixedBgPos: true,
      overflowY: "auto",
      closeBtnInside: true,
      preloader: false,
      midClick: true,
      removalDelay: 300,
      mainClass: "popup-mfp",
    });
  }
}

function bindFilters() {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "*";
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      updateFilterBackground(button);
      renderProjects();
    });
  });

  const selected = filterButtons.find((button) => button.classList.contains("active")) || filterButtons[0];
  if (selected) {
    activeFilter = selected.dataset.filter || "*";
    updateFilterBackground(selected);
  }

  window.addEventListener("resize", () => {
    const current = filterButtons.find((button) => button.classList.contains("active"));
    updateFilterBackground(current);
  });
}

async function loadProjects() {
  bindFilters();

  if (!isSupabaseConfigured) {
    renderProjects();
    return;
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    projects = (data && data.length) ? data : FALLBACK_PROJECTS;
    renderProjects();
  } catch (error) {
    console.error("Unable to load projects, showing fallback projects:", error);
    projects = FALLBACK_PROJECTS;
    renderProjects();
  }
}

loadProjects();

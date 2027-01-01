import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  ADMIN_EMAIL,
  isSupabaseConfigured,
} from "./supabase-config.js";

const loginPanel = document.getElementById("login-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const logoutButton = document.getElementById("logout-button");
const projectForm = document.getElementById("project-form");
const projectMessage = document.getElementById("project-message");
const projectList = document.getElementById("project-list");
const saveButton = document.getElementById("save-project");
const cancelEdit = document.getElementById("cancel-edit");
const editorTitle = document.getElementById("editor-title");
const imageInput = document.getElementById("project-image");
const imagePreview = document.getElementById("image-preview");

const CATEGORY_LABELS = { apps: "Apps", "ai-content": "AI Content", "ai-agents": "AI Agents", games: "Games" };
let supabase = null;
let projects = [];

function setMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `form-message ${type}`.trim();
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;",
  })[char]);
}

function showDashboard(show) {
  loginPanel.hidden = show;
  dashboardPanel.hidden = !show;
}

function resetEditor() {
  projectForm.reset();
  document.getElementById("project-id").value = "";
  document.getElementById("existing-image-path").value = "";
  document.getElementById("sort-order").value = "0";
  document.getElementById("is-published").checked = true;
  imagePreview.hidden = true;
  imagePreview.removeAttribute("src");
  editorTitle.textContent = "Add New Project";
  cancelEdit.hidden = true;
  setMessage(projectMessage, "");
}

async function ensureAdmin() {
  const { data: { session } } = await supabase.auth.getSession();
  const email = session?.user?.email?.toLowerCase();
  if (email === ADMIN_EMAIL.toLowerCase()) {
    showDashboard(true);
    await loadProjects();
  } else {
    if (session) await supabase.auth.signOut();
    showDashboard(false);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isSupabaseConfigured) {
    setMessage(loginMessage, "Add your Supabase URL and anon key in assets/js/supabase-config.js first.", "error");
    return;
  }

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  setMessage(loginMessage, "Signing in...");

  if (email !== ADMIN_EMAIL.toLowerCase()) {
    setMessage(loginMessage, "This email is not allowed to access the admin dashboard.", "error");
    return;
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    setMessage(loginMessage, error.message, "error");
    return;
  }

  setMessage(loginMessage, "");
  await ensureAdmin();
});

logoutButton.addEventListener("click", async () => {
  await supabase.auth.signOut();
  showDashboard(false);
  resetEditor();
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files?.[0];
  if (!file) {
    imagePreview.hidden = true;
    return;
  }
  imagePreview.src = URL.createObjectURL(file);
  imagePreview.hidden = false;
});

function projectListItem(project) {
  const image = project.image_url || "assets/img/portfolio/1.jpg";
  const status = project.is_published ? "Published" : "Draft";
  return `
    <article class="admin-project-item">
      <img alt="${escapeHTML(project.title)}" src="${escapeHTML(image)}"/>
      <div class="admin-project-copy">
        <div class="project-meta"><span>${escapeHTML(CATEGORY_LABELS[project.category] || project.category)}</span><span class="${project.is_published ? "published" : "draft"}">${status}</span></div>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.short_description || "")}</p>
      </div>
      <div class="project-actions">
        <button data-action="edit" data-id="${project.id}" title="Edit" type="button"><i class="fa-solid fa-pen"></i></button>
        <button class="danger" data-action="delete" data-id="${project.id}" title="Delete" type="button"><i class="fa-solid fa-trash"></i></button>
      </div>
    </article>`;
}

function renderList() {
  if (!projects.length) {
    projectList.innerHTML = '<p class="empty-state">No projects yet. Add your first project from the form.</p>';
    return;
  }
  projectList.innerHTML = projects.map(projectListItem).join("");
  projectList.querySelectorAll("button[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.action === "edit") editProject(button.dataset.id);
      if (button.dataset.action === "delete") deleteProject(button.dataset.id);
    });
  });
}

async function loadProjects() {
  projectList.innerHTML = '<p class="empty-state">Loading projects...</p>';
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    projectList.innerHTML = `<p class="empty-state error">${escapeHTML(error.message)}</p>`;
    return;
  }
  projects = data || [];
  renderList();
}

document.getElementById("refresh-projects").addEventListener("click", loadProjects);
cancelEdit.addEventListener("click", resetEditor);

function editProject(id) {
  const project = projects.find((item) => String(item.id) === String(id));
  if (!project) return;

  document.getElementById("project-id").value = project.id;
  document.getElementById("existing-image-path").value = project.image_path || "";
  document.getElementById("project-title").value = project.title || "";
  document.getElementById("project-category").value = project.category || "apps";
  document.getElementById("short-description").value = project.short_description || "";
  document.getElementById("full-description").value = project.description || "";
  document.getElementById("android-url").value = project.android_url || "";
  document.getElementById("ios-url").value = project.ios_url || "";
  document.getElementById("demo-url").value = project.demo_url || "";
  document.getElementById("video-url").value = project.video_url || "";
  document.getElementById("sort-order").value = project.sort_order ?? 0;
  document.getElementById("is-published").checked = Boolean(project.is_published);

  if (project.image_url) {
    imagePreview.src = project.image_url;
    imagePreview.hidden = false;
  }

  editorTitle.textContent = "Edit Project";
  cancelEdit.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function uploadImage(file) {
  if (!file) return null;
  if (file.size > 2 * 1024 * 1024) throw new Error("Image must be under 2 MB.");
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error("Use JPG, PNG, or WebP image.");

  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `projects/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("project-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("project-images").getPublicUrl(path);
  return { image_url: data.publicUrl, image_path: path };
}

projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  saveButton.disabled = true;
  setMessage(projectMessage, "Saving project...");

  const id = document.getElementById("project-id").value;
  const oldImagePath = document.getElementById("existing-image-path").value;
  let uploadedImage = null;

  try {
    uploadedImage = await uploadImage(imageInput.files?.[0]);
    const payload = {
      title: document.getElementById("project-title").value.trim(),
      category: document.getElementById("project-category").value,
      short_description: document.getElementById("short-description").value.trim(),
      description: document.getElementById("full-description").value.trim(),
      android_url: document.getElementById("android-url").value.trim() || null,
      ios_url: document.getElementById("ios-url").value.trim() || null,
      demo_url: document.getElementById("demo-url").value.trim() || null,
      video_url: document.getElementById("video-url").value.trim() || null,
      sort_order: Number(document.getElementById("sort-order").value) || 0,
      is_published: document.getElementById("is-published").checked,
      updated_at: new Date().toISOString(),
      ...(uploadedImage || {}),
    };

    let error;
    if (id) {
      ({ error } = await supabase.from("projects").update(payload).eq("id", id));
    } else {
      if (!uploadedImage) throw new Error("Select a project image.");
      ({ error } = await supabase.from("projects").insert(payload));
    }
    if (error) throw error;

    if (uploadedImage && oldImagePath) {
      await supabase.storage.from("project-images").remove([oldImagePath]);
    }

    const successMessage = id ? "Project updated successfully." : "Project added successfully.";
    resetEditor();
    setMessage(projectMessage, successMessage, "success");
    await loadProjects();
  } catch (error) {
    if (uploadedImage?.image_path) {
      await supabase.storage.from("project-images").remove([uploadedImage.image_path]);
    }
    setMessage(projectMessage, error.message || "Unable to save project.", "error");
  } finally {
    saveButton.disabled = false;
  }
});

async function deleteProject(id) {
  const project = projects.find((item) => String(item.id) === String(id));
  if (!project) return;
  const confirmed = window.confirm(`Delete “${project.title}”? This cannot be undone.`);
  if (!confirmed) return;

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) {
    window.alert(error.message);
    return;
  }
  if (project.image_path) {
    await supabase.storage.from("project-images").remove([project.image_path]);
  }
  if (document.getElementById("project-id").value === String(id)) resetEditor();
  await loadProjects();
}

if (!isSupabaseConfigured) {
  setMessage(loginMessage, "Setup required: add Supabase credentials in assets/js/supabase-config.js.", "error");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  supabase.auth.onAuthStateChange(() => ensureAdmin());
  ensureAdmin();
}

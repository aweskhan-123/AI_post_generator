let allPosts = [];

const postsTab = document.getElementById("postsTab");
const draftsTab = document.getElementById("draftsTab");
const grid = document.getElementById("grid");

/* ===============================
   LOAD POSTS
================================ */
async function loadFeed() {
  try {
    const res = await fetch("/api/feed");
    if (!res.ok) throw new Error("API failed");

    allPosts = await res.json();
    renderPosts("posted");
  } catch (err) {
    grid.innerHTML = "<p style='padding:16px'>Failed to load feed</p>";
    console.error(err);
  }
}

/* ===============================
   RENDER GRID
================================ */
function renderPosts(type) {
  grid.innerHTML = "";

  const filtered = allPosts.filter(p =>
    type === "posted" ? p.status === "posted" : p.status === "draft"
  );

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="padding:16px;color:#777">No ${type} posts</p>`;
    return;
  }

  filtered.forEach(post => {
    const item = document.createElement("div");
    item.className = "grid-item";
    if (post.status === "draft") item.classList.add("draft");

    item.innerHTML = post.image_url
      ? `<img src="${post.image_url}" />`
      : `<div class="no-image">No Image</div>`;

    item.onclick = () => openPostModal(post);
    grid.appendChild(item);
  });
}

/* ===============================
   MODAL (POST VIEW)
================================ */
function openPostModal(post) {
  const modal = document.createElement("div");
  modal.className = "modal";

  modal.innerHTML = `
    <div class="modal-content">
      <button class="close-btn">×</button>

      ${post.image_url ? `<img src="${post.image_url}" />` : ""}

      <div class="modal-caption">
        <strong>ai_creator</strong><br/>
        ${post.caption || ""}
      </div>

      <div class="modal-meta">
        Status: <b>${post.status}</b><br/>
        ${post.scheduled_at ? `Scheduled: ${new Date(post.scheduled_at).toLocaleString()}<br/>` : ""}
        ${post.posted_at ? `Posted: ${new Date(post.posted_at).toLocaleString()}` : ""}
      </div>
    </div>
  `;

  modal.querySelector(".close-btn").onclick = () => modal.remove();
  modal.onclick = e => { if (e.target === modal) modal.remove(); };

  document.body.appendChild(modal);
}

/* ===============================
   TABS
================================ */
postsTab.onclick = () => {
  postsTab.classList.add("active");
  draftsTab.classList.remove("active");
  renderPosts("posted");
};

draftsTab.onclick = () => {
  draftsTab.classList.add("active");
  postsTab.classList.remove("active");
  renderPosts("draft");
};

loadFeed();

let CURRENT_POST_ID = null;

/* ================================
   CAPTION
================================ */
async function generateCaption() {
  const prompt = document.getElementById("captionPrompt").value;
  const output = document.getElementById("captionResult");
  const btn = document.getElementById("captionBtn");

  if (!prompt) {
    output.innerText = "Enter a caption prompt.";
    return;
  }

  btn.disabled = true;
  btn.innerText = "Generating caption...";
  output.innerText = "Generating caption...";

  try {
    const res = await fetch("/api/generate-caption", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();

    CURRENT_POST_ID = data.post_id;
    output.innerText = data.caption;

    await loadFeed(); // 🔁 refresh feed

  } catch (err) {
    output.innerText = "Caption generation failed.";
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerText = "Generate Caption";
  }
}

/* ================================
   IMAGE
================================ */
async function generateImage() {
  const prompt = document.getElementById("imagePrompt").value;
  const img = document.getElementById("generatedImage");
  const btn = document.getElementById("imageBtn");

  if (!prompt) {
    alert("Enter image prompt.");
    return;
  }

  btn.disabled = true;
  btn.innerText = "Generating image...";
  img.style.display = "none";

  try {
    const res = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        post_id: null
      })
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();

    img.src = data.image_url;
    img.style.display = "block";

    await loadFeed(); // 🔁 refresh feed

  } catch (err) {
    alert("Image generation failed.");
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerText = "Generate Image";
  }
}

/* ================================
   SCHEDULER
================================ */
async function schedulePost() {
  const time = document.getElementById("scheduleTime").value;
  const status = document.getElementById("scheduleStatus");

  if (!CURRENT_POST_ID) {
    status.innerText = "Generate caption first.";
    return;
  }

  if (!time) {
    status.innerText = "Select date & time.";
    return;
  }

  status.innerText = "Scheduling post...";

  try {
    const res = await fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        post_id: CURRENT_POST_ID,
        scheduled_at: time
      })
    });

    if (!res.ok) throw new Error(await res.text());

    status.innerText = "Post scheduled successfully ✅";
    await loadFeed(); // 🔁 refresh feed

  } catch (err) {
    status.innerText = "Scheduling failed ❌";
    console.error(err);
  }
}

/* ================================
   FEED
================================ */
async function loadFeed() {
  const container = document.getElementById("feedContainer");

  try {
    const res = await fetch("/api/posts");
    if (!res.ok) throw new Error("Failed to load feed");

    const posts = await res.json();

    if (!posts.length) {
      container.innerHTML = `<p class="muted">No posts yet.</p>`;
      return;
    }

    container.innerHTML = posts.map(post => `
      <div class="post-card">
        ${post.image_url ? `<img src="${post.image_url}" />` : ""}
        <div class="post-body">
          <p class="caption">${post.caption || ""}</p>
          <span class="status ${post.status}">${post.status}</span>
        </div>
      </div>
    `).join("");

  } catch (err) {
    console.error("Feed load failed", err);
    container.innerHTML = `<p class="muted">Failed to load feed.</p>`;
  }
}

/* ================================
   INIT
================================ */
document.addEventListener("DOMContentLoaded", loadFeed);

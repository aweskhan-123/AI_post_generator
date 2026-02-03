const grid = document.getElementById("grid");
const tabs = document.querySelectorAll(".tab");

async function loadFeed(status) {
  tabs.forEach(t => t.classList.remove("active"));
  event.target.classList.add("active");

  grid.innerHTML = "<p class='loading'>Loading...</p>";

  try {
    const res = await fetch("/api/feed");
    if (!res.ok) throw new Error("API failed");

    const posts = await res.json();
    grid.innerHTML = "";

    const filtered = posts.filter(p => p.status === status && p.image_url);

    if (filtered.length === 0) {
      grid.innerHTML = `<p class="loading">No ${status} posts</p>`;
      return;
    }

    filtered.forEach(post => {
      const item = document.createElement("div");
      item.className = "grid-item";

      item.innerHTML = `
        <img src="${post.image_url}" />
        <div class="badge">${post.status}</div>
      `;

      grid.appendChild(item);
    });

  } catch (err) {
    grid.innerHTML = "<p class='loading'>Failed to load</p>";
    console.error(err);
  }
}

// default load
loadFeed("posted");

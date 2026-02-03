let CURRENT_POST_ID = null;

/* =========================
   CAPTION GENERATION
========================= */
document.getElementById("captionBtn").onclick = async () => {
  const prompt = document.getElementById("captionPrompt").value;
  const output = document.getElementById("captionResult");
  const btn = document.getElementById("captionBtn");

  if (!prompt) {
    output.innerText = "Enter a caption prompt.";
    return;
  }

  btn.disabled = true;
  btn.innerText = "Generating caption...";
  output.innerText = "";

  try {
    const res = await fetch("/api/generate-caption", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();

    // 🔑 SINGLE SOURCE OF TRUTH
    CURRENT_POST_ID = data.post_id;

    // ✅ Show caption in preview
    output.innerText = data.caption;

    console.log("Caption linked to post:", CURRENT_POST_ID);

  } catch (err) {
    output.innerText = "Caption generation failed.";
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerText = "Generate Caption";
  }
};


/* =========================
   IMAGE GENERATION
========================= */
document.getElementById("imageBtn").onclick = async () => {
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
        prompt: prompt,
        post_id: CURRENT_POST_ID   // 🔑 LINK IMAGE TO SAME POST
      })
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();

    // 🔑 If caption was not generated first, backend created post_id
    if (!CURRENT_POST_ID) {
      CURRENT_POST_ID = data.post_id;
      console.log("Image created new post:", CURRENT_POST_ID);
    }

    // ✅ Show image WITHOUT touching caption
    img.src = data.image_url;
    img.style.display = "block";

  } catch (err) {
    alert("Image generation failed.");
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerText = "Generate Image";
  }
};


/* =========================
   SCHEDULER
========================= */
document.getElementById("scheduleBtn").onclick = async () => {
  const time = document.getElementById("scheduleTime").value;
  const status = document.getElementById("scheduleStatus");

  if (!CURRENT_POST_ID) {
    status.innerText = "Generate caption or image first.";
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
    console.log("Scheduled post:", CURRENT_POST_ID);

  } catch (err) {
    status.innerText = "Scheduling failed ❌";
    console.error(err);
  }
};

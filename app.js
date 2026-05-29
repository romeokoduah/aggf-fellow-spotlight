/* ===== AGGF Fellow Spotlight Generator ===== */
(() => {
  const W = 1842, H = 2304;

  // --- Layout regions in native template pixels (tuned to AGGF.png) ---
  const CARDBG = "#f4f1ec"; // card background colour (for erasing icons)
  // Photo frame: fills the card cleanly (edge to edge, inside the border)
  const FRAME = { x: 84, y: 898, w: 674, h: 902, r: 44 };
  // Printed icon badges to remove (camera top-right, pencil bottom-right).
  // The pencil beside the name is covered by the full green name pill below.
  const ERASE = [
    { x: 688, y: 860, w: 104, h: 34, fill: "#ffffff" },  // camera: top strip (white bg)
    { x: 756, y: 892, w: 38,  h: 64, fill: "#ffffff" },  // camera: right protrusion
    { x: 694, y: 890, w: 66,  h: 66, fill: CARDBG },     // camera: inner corner (on card)
    { x: 664, y: 1704, w: 102, h: 98, fill: CARDBG },    // card pencil: on-card corner
    { x: 664, y: 1800, w: 128, h: 42, fill: "#ffffff" }, // card pencil: below the card
    { x: 756, y: 1704, w: 36,  h: 138, fill: "#ffffff" },// card pencil: right of the card
  ];
  // Name bar: the full green pill (drawn solid so the green fills the whole place)
  const NAME = { cx: 486, cy: 2014, maxW: 880, color: "#16361f", maxSize: 80 };
  const PILL = { x: -6, y: 1908, w: 1052, h: 212, r: 106, fill: "#bde7a7" };
  // "I AM AN AGGF FELLOW" speech bubble — relocated lower than the printed spot
  const BUBBLE = { x: 862, y: 852, w: 800, h: 366, drop: 82 };
  // bottom-right pill: replace printed "A FELLOW SPOTLIGHT TEMPLATE" with "FELLOW SPOTLIGHT"
  const SPOT = { x: 1198, y: 2064, w: 634, h: 64, r: 32, fill: "#bfe4ae",
                 text: "FELLOW SPOTLIGHT", color: "#16361f", size: 38 };
  // #MyAGGFGoals block below the bubble — 3 separate goal lines
  const GOALS = { x: 892, maxW: 770, tagY: 1356, tagSize: 54, tagColor: "#1d5631",
                  hashtag: "#MyAGGFGoals", lineY0: 1456, lineGap: 92, maxSize: 56,
                  color: "#16361f", dot: "#2f8f4e" };

  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  const loading = document.getElementById("loading");

  const photoInput = document.getElementById("photoInput");
  const dropzone = document.getElementById("dropzone");
  const nameInput = document.getElementById("nameInput");
  const zoom = document.getElementById("zoom");
  const resetBtn = document.getElementById("resetBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const shareBtn = document.getElementById("shareBtn");

  const state = {
    template: null,
    photo: null,
    name: "",
    goals: ["", "", ""],
    scale: 1,          // user zoom multiplier on top of cover-fit
    offsetX: 0,        // pan in native px
    offsetY: 0,
  };

  /* ---------- load template ---------- */
  const tpl = new Image();
  tpl.onload = () => { state.template = tpl; loading.style.display = "none"; render(); };
  tpl.onerror = () => { loading.textContent = "Could not load template-data.js"; };
  tpl.src = window.TEMPLATE_SRC;

  /* ---------- helpers ---------- */
  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function coverFit(img, fw, fh) {
    const s = Math.max(fw / img.width, fh / img.height);
    return s;
  }

  /* ---------- render ---------- */
  function render() {
    if (!state.template) return;
    ctx.clearRect(0, 0, W, H);

    // 1) the printed template (logos, headings, card art, name pill)
    ctx.drawImage(state.template, 0, 0, W, H);

    // 1a) erase the printed camera / pencil icon badges
    for (const e of ERASE) { ctx.fillStyle = e.fill; ctx.fillRect(e.x, e.y, e.w, e.h); }

    // 1b) move the "I AM AN AGGF FELLOW" bubble down: erase the printed one,
    //     then redraw that region lower
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(BUBBLE.x, BUBBLE.y, BUBBLE.w, BUBBLE.h);
    ctx.drawImage(state.template, BUBBLE.x, BUBBLE.y, BUBBLE.w, BUBBLE.h,
                  BUBBLE.x, BUBBLE.y + BUBBLE.drop, BUBBLE.w, BUBBLE.h);

    // 1c) replace printed "A FELLOW SPOTLIGHT TEMPLATE" with "FELLOW SPOTLIGHT"
    ctx.save();
    roundRectPath(ctx, SPOT.x, SPOT.y, SPOT.w, SPOT.h, SPOT.r);
    ctx.fillStyle = SPOT.fill;
    ctx.fill();
    ctx.restore();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = SPOT.color;
    ctx.font = `800 ${SPOT.size}px Poppins, "Arial Black", Arial, sans-serif`;
    ctx.fillText(SPOT.text, SPOT.x + SPOT.w / 2, SPOT.y + SPOT.h / 2 + 1);

    // 2) the participant's photo, clipped to the card frame, drawn ON TOP so it
    //    fills the entire card and covers the placeholder silhouette
    if (state.photo) {
      const img = state.photo;
      const base = coverFit(img, FRAME.w, FRAME.h);
      const s = base * state.scale;
      const dw = img.width * s, dh = img.height * s;
      const dx = FRAME.x + (FRAME.w - dw) / 2 + state.offsetX;
      const dy = FRAME.y + (FRAME.h - dh) / 2 + state.offsetY;
      ctx.save();
      roundRectPath(ctx, FRAME.x, FRAME.y, FRAME.w, FRAME.h, FRAME.r);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    // 3) name pill — always filled solid so the green fills the whole place
    ctx.save();
    roundRectPath(ctx, PILL.x, PILL.y, PILL.w, PILL.h, PILL.r);
    ctx.fillStyle = PILL.fill;
    ctx.fill();
    ctx.restore();
    if (state.name) {
      let size = NAME.maxSize;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = NAME.color;
      const txt = state.name.toUpperCase();
      do {
        ctx.font = `800 ${size}px Poppins, "Arial Black", Arial, sans-serif`;
        if (ctx.measureText(txt).width <= NAME.maxW) break;
        size -= 2;
      } while (size > 28);
      ctx.fillText(txt, NAME.cx, NAME.cy);
    }

    // 4) #MyAGGFGoals + 3 separate goal lines below the bubble
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = GOALS.tagColor;
    ctx.font = `800 ${GOALS.tagSize}px Poppins, "Arial Black", Arial, sans-serif`;
    ctx.fillText(GOALS.hashtag, GOALS.x, GOALS.tagY);

    state.goals.forEach((g, i) => {
      if (!g) return;
      const y = GOALS.lineY0 + i * GOALS.lineGap;
      const txt = g.toUpperCase();
      let size = GOALS.maxSize;
      do {
        ctx.font = `800 ${size}px Poppins, "Arial Black", Arial, sans-serif`;
        if (ctx.measureText(txt).width <= GOALS.maxW - 44) break;
        size -= 2;
      } while (size > 22);
      // bullet dot
      ctx.beginPath();
      ctx.fillStyle = GOALS.dot;
      ctx.arc(GOALS.x + 10, y + size * 0.55, 10, 0, Math.PI * 2);
      ctx.fill();
      // goal text
      ctx.fillStyle = GOALS.color;
      ctx.fillText(txt, GOALS.x + 40, y);
    });
  }

  /* ---------- photo loading ---------- */
  function loadPhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        state.photo = img;
        state.scale = 1; state.offsetX = 0; state.offsetY = 0;
        zoom.value = 1;
        downloadBtn.disabled = false;
        render();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  photoInput.addEventListener("change", e => loadPhotoFile(e.target.files[0]));
  ["dragover", "dragenter"].forEach(ev =>
    dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add("drag"); }));
  ["dragleave", "drop"].forEach(ev =>
    dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove("drag"); }));
  dropzone.addEventListener("drop", e => loadPhotoFile(e.dataTransfer.files[0]));

  /* ---------- name ---------- */
  nameInput.addEventListener("input", e => { state.name = e.target.value.trim(); render(); });

  /* ---------- goals (3 separate lines) ---------- */
  ["goal1", "goal2", "goal3"].forEach((id, i) => {
    document.getElementById(id).addEventListener("input", e => {
      state.goals[i] = e.target.value.trim();
      render();
    });
  });

  /* ---------- zoom & reset ---------- */
  zoom.addEventListener("input", e => { state.scale = parseFloat(e.target.value); render(); });
  resetBtn.addEventListener("click", () => {
    state.scale = 1; state.offsetX = 0; state.offsetY = 0; zoom.value = 1; render();
  });

  /* ---------- drag to pan ---------- */
  let dragging = false, lastX = 0, lastY = 0;
  function toNative(e) {
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / r.width, sy = canvas.height / r.height;
    const p = e.touches ? e.touches[0] : e;
    return { x: (p.clientX - r.left) * sx, y: (p.clientY - r.top) * sy };
  }
  function startDrag(e) {
    if (!state.photo) return;
    dragging = true; canvas.classList.add("grabbing");
    const p = toNative(e); lastX = p.x; lastY = p.y;
  }
  function moveDrag(e) {
    if (!dragging) return;
    e.preventDefault();
    const p = toNative(e);
    state.offsetX += p.x - lastX;
    state.offsetY += p.y - lastY;
    lastX = p.x; lastY = p.y;
    render();
  }
  function endDrag() { dragging = false; canvas.classList.remove("grabbing"); }
  canvas.addEventListener("mousedown", startDrag);
  window.addEventListener("mousemove", moveDrag);
  window.addEventListener("mouseup", endDrag);
  canvas.addEventListener("touchstart", startDrag, { passive: false });
  canvas.addEventListener("touchmove", moveDrag, { passive: false });
  canvas.addEventListener("touchend", endDrag);

  /* ---------- toast ---------- */
  let toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- export ---------- */
  function fileName() {
    const base = (state.name || "AGGF-Fellow").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
    return `${base}-AGGF-Fellow.png`;
  }
  function getBlob() {
    return new Promise(res => canvas.toBlob(res, "image/png", 1));
  }

  downloadBtn.addEventListener("click", async () => {
    if (!state.photo) { toast("Add a photo first 📷"); return; }
    const blob = await getBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast("Image saved ✅");
  });

  /* ---------- native share (with file when possible) ---------- */
  shareBtn.addEventListener("click", async () => {
    if (!state.photo) { toast("Add a photo first 📷"); return; }
    const blob = await getBlob();
    const file = new File([blob], fileName(), { type: "image/png" });
    const text = `I am an AGGF Fellow! 🌿 ${state.name || ""} #IAmAnAGGFFellow #AfricaGreenGrowthFellowship`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text, title: "I am an AGGF Fellow" });
        return;
      } catch (_) { /* user cancelled */ return; }
    }
    toast("Sharing not supported here — image downloaded instead");
    downloadBtn.click();
  });

  /* ---------- social network buttons ---------- */
  const SHARE_TEXT = "I am an AGGF Fellow! 🌿 #IAmAnAGGFFellow #AfricaGreenGrowthFellowship";
  const PAGE = encodeURIComponent(location.href);
  document.querySelectorAll(".soc").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!state.photo) { toast("Add a photo first 📷"); return; }
      const t = encodeURIComponent(`${SHARE_TEXT} ${state.name ? "— " + state.name : ""}`);
      const net = btn.dataset.net;
      let url;
      if (net === "whatsapp") url = `https://wa.me/?text=${t}`;
      else if (net === "twitter") url = `https://twitter.com/intent/tweet?text=${t}`;
      else if (net === "facebook") url = `https://www.facebook.com/sharer/sharer.php?u=${PAGE}&quote=${t}`;
      else if (net === "linkedin") url = `https://www.linkedin.com/sharing/share-offsite/?url=${PAGE}`;
      // ensure they have the file to attach
      if (state.photo) downloadBtn.click();
      window.open(url, "_blank", "noopener");
    });
  });
})();

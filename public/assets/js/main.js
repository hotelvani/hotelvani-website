/* Hotel Vani — site script. Edit SITE below to change contact details everywhere. */
const SITE = {
  whatsapp: "919847362035",          // WhatsApp number, country code first, no + or spaces
  phone: "+919847362035",
  email: "info@hotelvani.in"
};

(function () {
  "use strict";

  /* Header shadow on scroll */
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* Picture slots: show a soft placeholder until real photos are added */
  document.querySelectorAll(".ph").forEach((box) => {
    const img = box.querySelector("img");
    const fail = () => { box.classList.add("noimg"); if (img) img.remove(); };
    if (!img) return box.classList.add("noimg");
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  /* WhatsApp links */
  const waLink = (text) => "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(text);
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waLink(a.getAttribute("data-wa") || "Hello Hotel Vani, I would like to enquire.");
    a.target = "_blank"; a.rel = "noopener";
  });

  /* Reveal on scroll */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Rooms (data/rooms.json) */
  const roomsEl = document.getElementById("rooms-list");
  if (roomsEl) {
    fetch("/data/rooms.json").then((r) => r.json()).then((data) => {
      roomsEl.innerHTML = data.rooms.map((room) => {
        const price = room.rate
          ? '<p class="price">₹' + Number(room.rate).toLocaleString("en-IN") + ' <small>/ night</small></p>'
          : '<p class="price"><small>Rates on request</small></p>';
        const chips = (room.features || []).map((f) => '<span class="chip">' + esc(f) + "</span>").join("");
        return '<article class="card reveal in">' +
          '<div class="ph" data-label="' + esc(room.name) + ' photo"><img src="' + esc(room.image) + '" alt="' + esc(room.name) + ' at Hotel Vani" loading="lazy"></div>' +
          '<div class="card-body"><h3>' + esc(room.name) + "</h3>" +
          '<p class="muted">' + esc(room.summary) + "</p>" +
          '<div class="chips">' + chips + "</div>" + price +
          '<a class="btn btn-line" data-room="' + esc(room.name) + '" href="#">Enquire on WhatsApp</a></div></article>';
      }).join("");
      roomsEl.querySelectorAll(".ph").forEach((box) => {
        const img = box.querySelector("img");
        img.addEventListener("error", () => { box.classList.add("noimg"); img.remove(); });
      });
      roomsEl.querySelectorAll("[data-room]").forEach((a) => {
        a.href = waLink("Hello Hotel Vani, I would like to check availability for the " + a.dataset.room + ".");
        a.target = "_blank"; a.rel = "noopener";
      });
      if (data.note) { const n = document.getElementById("rooms-note"); if (n) n.textContent = data.note; }
    }).catch(() => { roomsEl.innerHTML = '<p class="muted">Please call us for room details.</p>'; });
  }

  /* Restaurant menu (data/menu.json) */
  const menuEl = document.getElementById("menu-list");
  if (menuEl) {
    fetch("/data/menu.json").then((r) => r.json()).then((data) => {
      const cats = (data.categories || []).filter((c) => (c.items || []).length);
      const tabs = document.getElementById("menu-tabs");
      if (!cats.length) {
        menuEl.outerHTML = '<div class="empty"><h3>Our full menu is coming soon</h3><p class="muted">For today\'s specials and prices, call or message us on WhatsApp.</p></div>';
        if (tabs) tabs.remove();
        return;
      }
      const render = (i) => {
        tabs.querySelectorAll(".tab").forEach((t, j) => t.setAttribute("aria-selected", String(i === j)));
        menuEl.innerHTML = cats[i].items.map((d) =>
          '<div class="dish"><div><h4><span class="veg' + (d.veg ? "" : " nv") + '" title="' + (d.veg ? "Vegetarian" : "Non-vegetarian") + '"></span>' + esc(d.name) + "</h4>" +
          (d.description ? "<p>" + esc(d.description) + "</p>" : "") + "</div>" +
          (d.price ? '<span class="dp">₹' + esc(d.price) + "</span>" : "") + "</div>").join("");
      };
      tabs.innerHTML = cats.map((c, i) => '<button class="tab" role="tab" aria-selected="false" data-i="' + i + '">' + esc(c.name) + "</button>").join("");
      tabs.addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) render(Number(b.dataset.i)); });
      render(0);
    }).catch(() => {});
  }

  /* Gallery lightbox */
  const box = document.getElementById("lightbox");
  if (box) {
    const big = box.querySelector("img");
    document.querySelectorAll(".gallery button").forEach((b) => {
      b.addEventListener("click", () => {
        const img = b.querySelector("img");
        if (!img) return;
        big.src = img.src; big.alt = img.alt; box.classList.add("open");
        box.querySelector("button").focus();
      });
    });
    const close = () => box.classList.remove("open");
    box.addEventListener("click", (e) => { if (e.target === box || e.target.tagName === "BUTTON") close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* Enquiry form: sends by WhatsApp or email */
  const form = document.getElementById("enquiry");
  if (form) {
    const err = form.querySelector(".form-error");
    const build = () => {
      const f = new FormData(form);
      const name = (f.get("name") || "").trim();
      const phone = (f.get("phone") || "").trim();
      if (!name || !phone) { err.textContent = "Please enter your name and phone number."; return null; }
      err.textContent = "";
      const lines = [
        "Enquiry from hotelvani.in",
        "Name: " + name,
        "Phone: " + phone,
        "Enquiry for: " + f.get("type"),
        f.get("date") ? "Date: " + f.get("date") : "",
        f.get("guests") ? "Guests: " + f.get("guests") : "",
        f.get("message") ? "Message: " + f.get("message") : ""
      ].filter(Boolean);
      return { subject: "Enquiry: " + f.get("type") + " – " + name, body: lines.join("\n") };
    };
    const sel = form.querySelector("select[name=type]");
    const want = new URLSearchParams(location.search).get("for");
    if (want && sel) [...sel.options].forEach((o) => { if (o.value.toLowerCase().startsWith(want.toLowerCase())) sel.value = o.value; });
    form.querySelector("[data-send=wa]").addEventListener("click", () => {
      const m = build(); if (m) window.open(waLink(m.body), "_blank", "noopener");
    });
    form.querySelector("[data-send=mail]").addEventListener("click", () => {
      const m = build(); if (m) location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.body);
    });
  }

  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();

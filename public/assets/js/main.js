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
    const fail = () => { if (img) img.remove(); };
    if (!img) return;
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

  /* Logo fallback */
  document.querySelectorAll(".brand img").forEach((img) => {
    const fail = () => img.closest(".brand").classList.add("noimg");
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");

  /* Rooms (data/rooms.json) */
  const roomsEl = document.getElementById("rooms-list");
  const rateEls = document.querySelectorAll("[data-rate]");
  if (roomsEl || rateEls.length) {
    fetch("/data/rooms.json").then((r) => r.json()).then((data) => {
      rateEls.forEach((el) => {
        const room = data.rooms.find((x) => x.id === el.dataset.rate);
        el.textContent = room && room.rate ? "From " + fmt(room.rate) + " / night" : "Rates on request";
      });
      if (!roomsEl) return;
      roomsEl.innerHTML = data.rooms.map((room) => {
        const price = room.rate
          ? '<p class="price">' + fmt(room.rate) + ' <small>/ night</small></p>'
          : '<p class="price"><small>Rates on request</small></p>';
        const chips = (room.features || []).map((f) => '<span class="chip">' + esc(f) + "</span>").join("");
        return '<article class="room-card" id="' + esc(room.id) + '">' +
          '<div class="ph" data-label="' + esc(room.name) + ' photo"><img src="' + esc(room.image) + '" alt="' + esc(room.name) + ' at Hotel Vani" loading="lazy"></div>' +
          "<h3>" + esc(room.name) + "</h3>" +
          '<p class="muted">' + esc(room.summary) + "</p>" +
          '<div class="chips">' + chips + "</div>" + price +
          '<a class="btn btn-dark" data-room="' + esc(room.name) + '" href="#">Check availability</a></article>';
      }).join("");
      roomsEl.querySelectorAll(".ph").forEach((box) => {
        const img = box.querySelector("img");
        img.addEventListener("error", () => img.remove());
      });
      roomsEl.querySelectorAll("[data-room]").forEach((a) => {
        a.href = waLink("Hello Hotel Vani, I would like to check availability for the " + a.dataset.room + ".");
        a.target = "_blank"; a.rel = "noopener";
      });
      if (data.note) { const n = document.getElementById("rooms-note"); if (n) n.textContent = data.note; }
    }).catch(() => { if (roomsEl) roomsEl.innerHTML = '<p class="muted">Please call us for room details.</p>'; });
  }

  /* Signature dishes on the home page */
  const sig = document.getElementById("signature");
  if (sig) {
    fetch("/data/menu.json").then((r) => r.json()).then((data) => {
      const items = [];
      (data.categories || []).forEach((c) => (c.items || []).forEach((d) => { if (d.signature) items.push(d); }));
      if (!items.length) { sig.innerHTML = '<div class="d"><span>Full menu coming soon</span><span></span></div>'; return; }
      sig.innerHTML = items.slice(0, 4).map((d) => '<div class="d"><span>' + esc(d.name) + "</span><span>" + (d.price ? fmt(d.price) : "") + "</span></div>").join("");
    }).catch(() => {});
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
          (d.price ? '<span class="dp">' + fmt(d.price) + "</span>" : "") + "</div>").join("");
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


  /* Booking bar: sends the dates to the front desk on WhatsApp */
  const booking = document.getElementById("booking");
  if (booking) {
    const today = new Date(); const iso = (d) => d.toISOString().slice(0, 10);
    const ci = booking.querySelector("[name=checkin]"), co = booking.querySelector("[name=checkout]");
    if (ci && !ci.value) { ci.min = iso(today); }
    if (co && !co.value) { co.min = iso(today); }
    if (ci && co) ci.addEventListener("change", () => { co.min = ci.value; if (co.value && co.value <= ci.value) co.value = ""; });
    booking.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(booking);
      const nice = (v) => v ? new Date(v + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "not decided";
      const msg = ["Hello Hotel Vani, I would like to check room availability.",
        "Check-in: " + nice(f.get("checkin")),
        "Check-out: " + nice(f.get("checkout")),
        "Guests: " + f.get("guests"),
        "Room: " + f.get("room")].join("\n");
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();

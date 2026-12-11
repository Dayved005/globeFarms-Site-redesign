(() => {
  const $ = (s, c = document) => c.querySelector(s),
    $$ = (s, c = document) => [...c.querySelectorAll(s)];
  document.documentElement.classList.add("js");
  const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  $("#yr").textContent = new Date().getFullYear();
  // navbar, back-to-top
  const bar = $(".bar"),
    top = $("#top");
  addEventListener(
    "scroll",
    () => {
      const y = scrollY;
      bar.classList.toggle("sm", y > 60);
      top.classList.toggle("show", y > 400);
    },
    { passive: true },
  );
  top.onclick = () => scrollTo({ top: 0, behavior: rm ? "auto" : "smooth" });
  // mobile menu
  const b = $("#burger"),
    nav = $("#nav"),
    sc = $("#scrim");
  const menu = (o) => {
    b.classList.toggle("open", o);
    nav.classList.toggle("open", o);
    sc.classList.toggle("open", o);
    b.setAttribute("aria-expanded", o);
    document.body.style.overflow = o ? "hidden" : "";
  };
  b.onclick = () => menu(!nav.classList.contains("open"));
  sc.onclick = () => menu(false);
  $$("a", nav).forEach((a) => (a.onclick = () => menu(false)));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu(false);
  });
  addEventListener("resize", () => innerWidth > 900 && menu(false));
  // active section + reveal
  const links = $$("#nav a"),
    so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            links.forEach((a) =>
              a.classList.toggle("on", a.hash === "#" + e.target.id),
            );
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
  $$("main section[id]").forEach((s) => so.observe(s));
  const ro = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          ro.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  $$(".rv").forEach((el) => ro.observe(el));
  // carousels
  $$(".pcard").forEach((c) => {
    $$(".enq", c).forEach(
      (a) =>
        (a.onclick = () => {
          $("#product").value = a.dataset.p;
        }),
    );
    if (!$(".nb", c)) return;
    const t = $(".track", c);
    let id;
    const go = (d) => {
      const m = t.scrollWidth - t.clientWidth;
      if (d > 0 && t.scrollLeft >= m - 5)
        t.scrollTo({ left: 0, behavior: "smooth" });
      else if (d < 0 && t.scrollLeft <= 5)
        t.scrollTo({ left: m, behavior: "smooth" });
      else t.scrollBy({ left: d * t.clientWidth, behavior: "smooth" });
    };
    const start = () => {
        if (!rm) {
          stop();
          id = setInterval(() => go(1), 4000);
        }
      },
      stop = () => clearInterval(id);
    $(".p", c).onclick = () => go(-1);
    $(".n", c).onclick = () => go(1);
    ["mouseenter", "focusin", "touchstart"].forEach((v) =>
      c.addEventListener(v, stop, { passive: true }),
    );
    ["mouseleave", "focusout"].forEach((v) => c.addEventListener(v, start));
    start();
  });
  // order form -> opens email app (no backend needed on static hosting)
  const f = $("#orderForm"),
    st = $("#st");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", f).forEach((i) => {
      const bad = !i.value.trim() || (i.type === "email" && !i.validity.valid);
      i.setAttribute("aria-invalid", bad);
      $(".err", i.parentNode).textContent = bad
        ? "Please fill this in correctly."
        : "";
      if (bad) ok = false;
    });
    if (!ok) {
      st.textContent = "Please fix the highlighted fields.";
      return;
    }
    const v = (n) => f.elements[n].value.trim(),
      body = `Name: ${v("name")}\nPhone: ${v("phone")}\nProduct: ${v("product")}\nQuantity: ${v("qty") || "-"}\n\n${v("msg")}`;
    st.textContent =
      "Opening your email app… if nothing opens, email info@globefarmsventures.com directly.";
    location.href =
      "mailto:info@globefarmsventures.com?subject=" +
      encodeURIComponent("Order enquiry: " + v("product")) +
      "&body=" +
      encodeURIComponent(body);
  });
})();

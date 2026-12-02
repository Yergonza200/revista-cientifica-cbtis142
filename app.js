(function () {
  const PAGE_INDEX_DATA = [
    { file: "PaginaPrincipal.html", title: "Portada e Índice", keywords: "portada indice equipo lili quintana cbtis 142 energia quimica fisica" },
    { file: "Pagina1.html", title: "Termodinámica y Energía", keywords: "termodinamica entalpia calor entropia enlaces exotermica endotermica" },
    { file: "Pagina2.html", title: "Electromagnetismo y Cargas", keywords: "electromagnetismo coulomb ohm carga ion espectro luz visible magnetismo" },
    { file: "Pagina3.html", title: "Sabías que...", keywords: "sabias que agujero negro gravedad magnetismo tierra energia enlaces" },
    { file: "Pagina4.html", title: "Biografías Científicas", keywords: "biografias newton einstein tesla curie lavoisier fierro" },
    { file: "Pagina5.html", title: "Premio Nobel 2026", keywords: "premio nobel 2026 fisica quimica descubrimientos aportes" },
    { file: "Pagina6.html", title: "Entrevista Científica", keywords: "entrevista experiencia profesional preguntas respuestas ciencia" },
    { file: "Pagina7.html", title: "Foro de Ciencias CBTis 142", keywords: "foro ciencias cbtis 142 semana nacional ciencia tecnologia alidet uv tecnm" },
    { file: "Pagina8.html", title: "Festival Académico DGETI 2026", keywords: "festival academico dgeti 2026 local zona ganadores" },
    { file: "Pagina9.html", title: "Juego y Anuncio", keywords: "juego sopa de letras anuncio publicitario" }
  ];

  function initAmbientNature() {
    const layer = document.createElement("div");
    layer.className = "ambient-layer";
    layer.setAttribute("aria-hidden", "true");

    const leafIcons = ["🍃", "🍂", "🌿", "🍁"];
    const totalLeaves = 14;

    for (let i = 0; i < totalLeaves; i++) {
      const leaf = document.createElement("span");
      leaf.className = "falling-leaf";
      leaf.textContent = leafIcons[i % leafIcons.length];
      leaf.style.left = `${(i * 7.2 + Math.random() * 4) % 98}%`;
      leaf.style.animationDuration = `${11 + (i % 6) * 2.1}s`;
      leaf.style.animationDelay = `${-(i * 1.4)}s`;
      leaf.style.fontSize = `${0.95 + (i % 3) * 0.25}rem`;
      layer.appendChild(leaf);
    }

    document.body.appendChild(layer);

    // Ardilla animada SVG en el borde inferior
    const squirrel = document.createElement("div");
    squirrel.className = "squirrel-runner";
    squirrel.setAttribute("aria-hidden", "true");
    squirrel.innerHTML = `
      <svg viewBox="0 0 110 80" width="74" height="54" xmlns="http://www.w3.org/2000/svg">
        <g class="squirrel-body-bounce">
          <path class="squirrel-tail-wag" d="M26 52 C4 48, 2 18, 22 10 C38 4, 48 18, 40 34 C34 45, 36 52, 26 52 Z" fill="#b45309"/>
          <path class="squirrel-tail-wag" d="M25 48 C10 44, 10 22, 24 16 C35 12, 41 22, 35 34 Z" fill="#d97706"/>
          <ellipse cx="52" cy="48" rx="18" ry="13" fill="#92400e"/>
          <ellipse cx="54" cy="51" rx="11" ry="8" fill="#fde68a"/>
          <circle cx="72" cy="36" r="12" fill="#b45309"/>
          <ellipse cx="68" cy="24" rx="3.5" ry="6" fill="#78350f"/>
          <ellipse cx="75" cy="24" rx="3.5" ry="6" fill="#92400e"/>
          <circle cx="76" cy="34" r="2.2" fill="#111827"/>
          <circle cx="76.7" cy="33.3" r="0.8" fill="#ffffff"/>
          <circle cx="83" cy="37" r="2" fill="#451a03"/>
          <rect x="42" y="57" width="8" height="6" rx="3" fill="#78350f"/>
          <rect x="60" y="57" width="8" height="6" rx="3" fill="#78350f"/>
          <circle cx="81" cy="46" r="4.5" fill="#78350f"/>
        </g>
      </svg>
    `;
    document.body.appendChild(squirrel);

    // Botón en la barra superior para pausar/activar hojas y ardilla
    const nav = document.querySelector(".tabs-nav");
    if (nav) {
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "ambient-toggle";
      toggleBtn.textContent = "🍃 Animación: ON";

      const saved = localStorage.getItem("ambientPaused") === "true";
      if (saved) {
        document.body.classList.add("ambient-paused");
        toggleBtn.textContent = "🍃 Animación: OFF";
      }

      toggleBtn.addEventListener("click", () => {
        const isPaused = document.body.classList.toggle("ambient-paused");
        localStorage.setItem("ambientPaused", String(isPaused));
        toggleBtn.textContent = isPaused ? "🍃 Animación: OFF" : "🍃 Animación: ON";
      });

      nav.appendChild(toggleBtn);
    }
  }

  function markActiveNavLink() {
    const currentFile = window.location.pathname.split("/").pop() || "PaginaPrincipal.html";
    document.querySelectorAll(".tab-link").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentFile);
    });
  }

  function initCarousel() {
    const slides = document.querySelectorAll(".carousel-slide");
    const dots = document.querySelectorAll(".c-dot");
    const prevBtn = document.getElementById("prevSlide");
    const nextBtn = document.getElementById("nextSlide");
    if (!slides.length) return;

    let current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === current));
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    if (prevBtn) prevBtn.addEventListener("click", () => showSlide(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showSlide(current + 1));

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => showSlide(idx));
    });
  }

  function initQuickSearch() {
    const input = document.getElementById("quickSearchInput");
    const btn = document.getElementById("quickSearchBtn");
    const box = document.getElementById("searchResultBox");
    if (!input || !btn || !box) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        box.classList.remove("visible");
        box.innerHTML = "";
        return;
      }

      const matches = PAGE_INDEX_DATA.filter(
        (item) => item.title.toLowerCase().includes(q) || item.keywords.includes(q) || item.file.toLowerCase().includes(q)
      );

      box.classList.add("visible");
      if (!matches.length) {
        box.innerHTML = `No se encontraron coincidencias directas para "<strong>${input.value}</strong>". Prueba con términos como <em>termodinámica, electromagnetismo, nobel, foro, dgeti</em> o <em>juego</em>.`;
        return;
      }

      const linksHtml = matches
        .map((m) => `<a class="btn-sec" href="${m.file}">${m.title}</a>`)
        .join(" ");

      box.innerHTML = `<p style="margin-bottom:8px;">Resultados encontrados para "<strong>${input.value}</strong>":</p><div style="display:flex;flex-wrap:wrap;gap:8px;">${linksHtml}</div>`;
    }

    btn.addEventListener("click", runSearch);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runSearch();
    });
  }

  function initArticleSubtabs() {
    document.querySelectorAll(".article-card").forEach((article) => {
      const buttons = article.querySelectorAll(".subtab-btn");
      const panels = article.querySelectorAll(".subpanel");

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.dataset.sub;
          buttons.forEach((b) => b.classList.remove("active"));
          panels.forEach((p) => p.classList.remove("active"));
          btn.classList.add("active");
          const activePanel = article.querySelector(`#${targetId}`);
          if (activePanel) activePanel.classList.add("active");
        });
      });
    });
  }

  function initInterviewAccordion() {
    document.querySelectorAll(".qa-question").forEach((qBtn) => {
      qBtn.addEventListener("click", () => {
        const card = qBtn.closest(".qa-card");
        if (card) card.classList.toggle("open");
      });
    });
  }

  function initForoFilters() {
    const filterButtons = document.querySelectorAll("[data-foro-filter]");
    const blocks = document.querySelectorAll("[data-foro-block]");
    const participantInput = document.getElementById("foroParticipantSearch");

    function applyFilter(target) {
      filterButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.foroFilter === target);
      });

      blocks.forEach((block) => {
        const blockType = block.dataset.foroBlock;
        if (target === "all" || blockType === target) {
          block.style.display = "";
        } else {
          block.style.display = "none";
        }
      });
    }

    if (filterButtons.length && blocks.length) {
      filterButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const target = btn.dataset.foroFilter;
          applyFilter(target);
        });
      });
    }

    if (participantInput) {
      participantInput.addEventListener("input", () => {
        const query = participantInput.value.trim().toLowerCase();
        if (query) {
          applyFilter("all");
        }
        document.querySelectorAll(".searchable-foro-item").forEach((item) => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(query) ? "" : "none";
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initAmbientNature();
    markActiveNavLink();
    initCarousel();
    initQuickSearch();
    initArticleSubtabs();
    initInterviewAccordion();
    initForoFilters();
  });
})();
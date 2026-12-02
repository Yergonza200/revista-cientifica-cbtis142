document.addEventListener("DOMContentLoaded", () => {
  const modeWordSearchBtn = document.getElementById("modeWordSearchBtn");
  const modeCrosswordBtn = document.getElementById("modeCrosswordBtn");
  const panelWordSearch = document.getElementById("panelWordSearch");
  const panelCrossword = document.getElementById("panelCrossword");

  if (modeWordSearchBtn && modeCrosswordBtn && panelWordSearch && panelCrossword) {
    modeWordSearchBtn.addEventListener("click", () => {
      modeWordSearchBtn.classList.add("active");
      modeWordSearchBtn.setAttribute("aria-selected", "true");
      modeCrosswordBtn.classList.remove("active");
      modeCrosswordBtn.setAttribute("aria-selected", "false");
      panelWordSearch.classList.add("active");
      panelCrossword.classList.remove("active");
    });

    modeCrosswordBtn.addEventListener("click", () => {
      modeCrosswordBtn.classList.add("active");
      modeCrosswordBtn.setAttribute("aria-selected", "true");
      modeWordSearchBtn.classList.remove("active");
      modeWordSearchBtn.setAttribute("aria-selected", "false");
      panelCrossword.classList.add("active");
      panelWordSearch.classList.remove("active");
    });
  }

  // ==================== MODO 1: SOPA DE LETRAS 14x14 ====================
  const wsGridEl = document.getElementById("wordSearchGrid");
  const wsWordsListEl = document.getElementById("wsWordsList");
  const wsCounterEl = document.getElementById("wsCounter");
  const wsStatusEl = document.getElementById("wsStatus");
  const wsResetBtn = document.getElementById("wsResetBtn");
  const wsHintBtn = document.getElementById("wsHintBtn");

  if (wsGridEl && wsWordsListEl) {
    const SIZE = 14;
    const WORDS = [
      "CHERENKOV",
      "NEUTRINO",
      "ENTROPIA",
      "ENTALPIA",
      "QUIRALIDAD",
      "CATALISIS",
      "INDUCCION",
      "ISOTERMA"
    ];

    const DIRECTIONS = [
      { dr: 0, dc: 1 },   // horizontal derecha
      { dr: 1, dc: 0 },   // vertical abajo
      { dr: 1, dc: 1 },   // diagonal abajo-derecha
      { dr: 0, dc: -1 },  // horizontal reversa
      { dr: -1, dc: 0 },  // vertical reversa
      { dr: -1, dc: 1 },  // diagonal arriba-derecha
      { dr: 1, dc: -1 },  // diagonal abajo-izquierda
      { dr: -1, dc: -1 }  // diagonal arriba-izquierda
    ];

    const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
    let board = [];
    let placements = [];
    let foundWords = new Set();
    let startCell = null;

    function canPlaceWord(grid, word, r, c, dr, dc) {
      const endR = r + dr * (word.length - 1);
      const endC = c + dc * (word.length - 1);
      if (endR < 0 || endR >= SIZE || endC < 0 || endC >= SIZE) return false;

      for (let i = 0; i < word.length; i++) {
        const rr = r + dr * i;
        const cc = c + dc * i;
        const existing = grid[rr][cc];
        if (existing && existing !== word[i]) {
          return false;
        }
      }
      return true;
    }

    function generatePlacements() {
      for (let attempt = 0; attempt < 300; attempt++) {
        const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(""));
        const placed = [];
        let allOk = true;

        // Ordenar de más larga a más corta facilita encajar todas sin conflictos
        const orderedWords = [...WORDS].sort((a, b) => b.length - a.length);

        for (const word of orderedWords) {
          let isPlaced = false;
          const dirs = [...DIRECTIONS].sort(() => Math.random() - 0.5);

          for (let tries = 0; tries < 250 && !isPlaced; tries++) {
            const dir = dirs[tries % dirs.length];
            const r = Math.floor(Math.random() * SIZE);
            const c = Math.floor(Math.random() * SIZE);

            if (canPlaceWord(grid, word, r, c, dir.dr, dir.dc)) {
              const cells = [];
              for (let i = 0; i < word.length; i++) {
                const rr = r + dir.dr * i;
                const cc = c + dir.dc * i;
                grid[rr][cc] = word[i];
                cells.push({ r: rr, c: cc });
              }
              placed.push({
                word,
                r,
                c,
                dr: dir.dr,
                dc: dir.dc,
                cells
              });
              isPlaced = true;
            }
          }

          if (!isPlaced) {
            allOk = false;
            break;
          }
        }

        if (allOk) {
          // Mantener el orden original de WORDS en la lista visual
          const sortedByOriginal = WORDS.map((w) => placed.find((p) => p.word === w));
          return { grid, placed: sortedByOriginal };
        }
      }

      throw new Error("No se pudieron acomodar todas las palabras en la cuadrícula.");
    }

    function buildBoard() {
      const generated = generatePlacements();
      board = generated.grid;
      placements = generated.placed;
      foundWords = new Set();
      startCell = null;

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (!board[r][c]) {
            board[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
          }
        }
      }

      renderBoard();
      renderWordsList();
      updateWsCounter();
      if (wsStatusEl) wsStatusEl.textContent = "";
    }

    function renderBoard() {
      wsGridEl.innerHTML = "";
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ws-cell";
          btn.textContent = board[r][c];
          btn.dataset.r = r;
          btn.dataset.c = c;
          btn.addEventListener("click", () => handleCellClick(r, c, btn));
          wsGridEl.appendChild(btn);
        }
      }
      highlightFoundCells();
    }

    function renderWordsList() {
      wsWordsListEl.innerHTML = "";
      for (const p of placements) {
        const li = document.createElement("li");
        li.textContent = p.word;
        li.dataset.word = p.word;
        if (foundWords.has(p.word)) li.classList.add("found");
        wsWordsListEl.appendChild(li);
      }
    }

    function updateWsCounter() {
      if (wsCounterEl) {
        wsCounterEl.textContent = `Encontradas: ${foundWords.size} / ${placements.length}`;
      }
    }

    function clearSelection() {
      wsGridEl.querySelectorAll(".ws-cell.selected").forEach((el) => el.classList.remove("selected"));
      startCell = null;
    }

    function highlightFoundCells() {
      wsGridEl.querySelectorAll(".ws-cell").forEach((el) => el.classList.remove("found"));
      for (const p of placements) {
        if (!foundWords.has(p.word)) continue;
        for (const pt of p.cells) {
          const cell = wsGridEl.querySelector(`.ws-cell[data-r="${pt.r}"][data-c="${pt.c}"]`);
          if (cell) cell.classList.add("found");
        }
      }
    }

    function checkLine(r1, c1, r2, c2) {
      const drSign = Math.sign(r2 - r1);
      const dcSign = Math.sign(c2 - c1);
      const lenR = Math.abs(r2 - r1);
      const lenC = Math.abs(c2 - c1);

      if (lenR !== 0 && lenC !== 0 && lenR !== lenC) {
        if (wsStatusEl) wsStatusEl.textContent = "Selecciona en línea recta (horizontal, vertical o diagonal).";
        return;
      }

      const steps = Math.max(lenR, lenC) + 1;
      const lineCoords = [];
      let candidate = "";

      for (let i = 0; i < steps; i++) {
        const rr = r1 + drSign * i;
        const cc = c1 + dcSign * i;
        lineCoords.push(`${rr},${cc}`);
        candidate += board[rr][cc];
      }

      const reversed = candidate.split("").reverse().join("");
      const match = placements.find((p) => {
        if (foundWords.has(p.word)) return false;
        const wordCoords = p.cells.map((pt) => `${pt.r},${pt.c}`);
        const sameForward =
          p.word === candidate &&
          lineCoords.length === wordCoords.length &&
          lineCoords.every((val, idx) => val === wordCoords[idx]);
        const sameBackward =
          p.word === reversed &&
          lineCoords.length === wordCoords.length &&
          [...lineCoords].reverse().every((val, idx) => val === wordCoords[idx]);
        return sameForward || sameBackward;
      });

      if (match) {
        foundWords.add(match.word);
        highlightFoundCells();
        renderWordsList();
        updateWsCounter();
        if (wsStatusEl) {
          wsStatusEl.textContent =
            foundWords.size === placements.length
              ? "¡Excelente! Encontraste las 8 palabras científicas."
              : `¡Bien! Encontraste "${match.word}".`;
        }
      } else if (wsStatusEl) {
        wsStatusEl.textContent = "Esa selección no coincide con una palabra pendiente.";
      }
    }

    function handleCellClick(r, c, btn) {
      if (!startCell) {
        clearSelection();
        startCell = { r, c };
        btn.classList.add("selected");
        if (wsStatusEl) wsStatusEl.textContent = "Ahora haz clic en la última letra de la palabra.";
        return;
      }
      checkLine(startCell.r, startCell.c, r, c);
      clearSelection();
    }

    if (wsHintBtn) {
      wsHintBtn.addEventListener("click", () => {
        const remaining = placements.filter((p) => !foundWords.has(p.word));
        if (!remaining.length) {
          if (wsStatusEl) wsStatusEl.textContent = "Ya completaste toda la sopa de letras.";
          return;
        }
        const target = remaining[0];
        const firstCell = wsGridEl.querySelector(`.ws-cell[data-r="${target.r}"][data-c="${target.c}"]`);
        if (firstCell) {
          firstCell.classList.add("hint-pulse");
          setTimeout(() => firstCell.classList.remove("hint-pulse"), 1600);
        }
        if (wsStatusEl) {
          wsStatusEl.textContent = `Pista: "${target.word}" (${target.word.length} letras) empieza en fila ${target.r + 1}, columna ${target.c + 1}.`;
        }
      });
    }

    if (wsResetBtn) {
      wsResetBtn.addEventListener("click", buildBoard);
    }

    buildBoard();
  }

  // ==================== MODO 2: CRUCIGRAMA ====================
  const cwBoardEl = document.getElementById("crosswordBoard");
  const cwScoreEl = document.getElementById("cwScore");
  const cwStatusEl = document.getElementById("cwStatus");
  const cwCheckBtn = document.getElementById("cwCheckBtn");
  const cwRevealBtn = document.getElementById("cwRevealBtn");
  const cwResetBtn = document.getElementById("cwResetBtn");

  if (cwBoardEl) {
    const CW_ROWS = 11;
    const CW_COLS = 13;

    const verifiedEntries = [
      { id: "1H", word: "ENTROPIA", r: 2, c: 1, dr: 0, dc: 1, num: "1" },
      { id: "1V", word: "NEUTRINO", r: 2, c: 2, dr: 1, dc: 0, num: "" },
      { id: "2V", word: "CATALISIS", r: 1, c: 8, dr: 1, dc: 0, num: "2" },
      { id: "2H", word: "CHERENKOV", r: 0, c: 0, dr: 0, dc: 1, num: "3" },
      { id: "3H", word: "QUIRALIDAD", r: 7, c: 3, dr: 0, dc: 1, num: "4" },
      { id: "3V", word: "INDUCCION", r: 1, c: 11, dr: 1, dc: 0, num: "5" }
    ];

    const solutionGrid = Array.from({ length: CW_ROWS }, () => Array(CW_COLS).fill(null));
    const numGrid = Array.from({ length: CW_ROWS }, () => Array(CW_COLS).fill(""));

    for (const e of verifiedEntries) {
      if (e.num && !numGrid[e.r][e.c]) numGrid[e.r][e.c] = e.num;
      for (let i = 0; i < e.word.length; i++) {
        const rr = e.r + e.dr * i;
        const cc = e.c + e.dc * i;
        solutionGrid[rr][cc] = e.word[i];
      }
    }

    const inputsMap = new Map();
    let solvedIds = new Set();

    function refreshScore() {
      if (cwScoreEl) {
        cwScoreEl.textContent = `Palabras correctas: ${solvedIds.size} / ${verifiedEntries.length}`;
      }
      return solvedIds.size;
    }

    function renderCrossword() {
      cwBoardEl.innerHTML = "";
      cwBoardEl.style.gridTemplateColumns = `repeat(${CW_COLS}, minmax(26px, 36px))`;
      inputsMap.clear();
      solvedIds = new Set();

      for (let r = 0; r < CW_ROWS; r++) {
        for (let c = 0; c < CW_COLS; c++) {
          const cell = document.createElement("div");
          const ans = solutionGrid[r][c];
          if (!ans) {
            cell.className = "cw-cell cw-block";
            cwBoardEl.appendChild(cell);
            continue;
          }

          cell.className = "cw-cell cw-active";
          if (numGrid[r][c]) {
            const badge = document.createElement("span");
            badge.className = "cw-num";
            badge.textContent = numGrid[r][c];
            cell.appendChild(badge);
          }

          const input = document.createElement("input");
          input.type = "text";
          input.maxLength = 1;
          input.className = "cw-input";
          input.dataset.r = r;
          input.dataset.c = c;
          input.setAttribute("aria-label", `Fila ${r + 1}, Columna ${c + 1}`);

          input.addEventListener("input", () => {
            input.value = input.value.toUpperCase().replace(/[^A-ZÑ]/g, "");
            input.classList.remove("cw-ok", "cw-wrong");
            for (const e of verifiedEntries) {
              let complete = true;
              for (let i = 0; i < e.word.length; i++) {
                const rr = e.r + e.dr * i;
                const cc = e.c + e.dc * i;
                const el = inputsMap.get(`${rr},${cc}`);
                if (!el || el.value.toUpperCase() !== e.word[i]) {
                  complete = false;
                  break;
                }
              }
              if (complete) solvedIds.add(e.id);
            }
            refreshScore();
          });

          cell.appendChild(input);
          inputsMap.set(`${r},${c}`, input);
          cwBoardEl.appendChild(cell);
        }
      }
      refreshScore();
    }

    if (cwCheckBtn) {
      cwCheckBtn.addEventListener("click", () => {
        for (const e of verifiedEntries) {
          let allMatch = true;
          for (let i = 0; i < e.word.length; i++) {
            const rr = e.r + e.dr * i;
            const cc = e.c + e.dc * i;
            const inp = inputsMap.get(`${rr},${cc}`);
            const val = inp ? inp.value.trim().toUpperCase() : "";
            if (val !== e.word[i]) allMatch = false;
            if (inp && val) {
              inp.classList.remove("cw-ok", "cw-wrong");
              inp.classList.add(val === e.word[i] ? "cw-ok" : "cw-wrong");
            }
          }
          if (allMatch) solvedIds.add(e.id);
        }
        const total = refreshScore();
        if (cwStatusEl) {
          cwStatusEl.textContent =
            total === verifiedEntries.length
              ? "¡Impecable! Completaste todo el crucigrama científico."
              : `Llevas ${total} de ${verifiedEntries.length} palabras correctas. Revisa las casillas marcadas.`;
        }
      });
    }

    if (cwRevealBtn) {
      cwRevealBtn.addEventListener("click", () => {
        const target = verifiedEntries.find((e) => !solvedIds.has(e.id));
        if (!target) {
          refreshScore();
          if (cwStatusEl) cwStatusEl.textContent = "Todas las palabras ya fueron reveladas.";
          return;
        }
        for (let i = 0; i < target.word.length; i++) {
          const rr = target.r + target.dr * i;
          const cc = target.c + target.dc * i;
          const inp = inputsMap.get(`${rr},${cc}`);
          if (inp) {
            inp.value = target.word[i];
            inp.classList.remove("cw-wrong");
            inp.classList.add("cw-ok");
          }
        }
        solvedIds.add(target.id);
        const total = refreshScore();
        if (cwStatusEl) {
          cwStatusEl.textContent = `Se reveló "${target.word}" (${target.id}) — ${total} / ${verifiedEntries.length}.`;
        }
      });
    }

    if (cwResetBtn) {
      cwResetBtn.addEventListener("click", () => {
        renderCrossword();
        if (cwStatusEl) cwStatusEl.textContent = "Casillas limpiadas.";
      });
    }

    renderCrossword();
  }

  // ==================== BOTÓN DE ANUNCIO ====================
  const adBtn = document.getElementById("adActionBtn");
  const adFeedback = document.getElementById("adFeedback");
  if (adBtn && adFeedback) {
    adBtn.addEventListener("click", () => {
      adFeedback.textContent =
        "Explora las secciones de Termodinámica, Electromagnetismo, Premio Nobel 2026 y Foro de Ciencias para repasar cada concepto.";
    });
  }
});
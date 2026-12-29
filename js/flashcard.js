/* ============================================================
   ENGLISH HUB — MOBILE-FIRST FLASHCARD APP (flashcard.html)
   Supports direct links: flashcard.html?deck=2026-12-29
   ============================================================ */

(function () {
  const STORAGE_KEY = "english_hub_mastered_v1";
  const decks = window.VOCAB_DECKS || [];

  let currentDeckId = "all";
  let cards = [];
  let currentIndex = 0;
  let isFlipped = false;

  // Quiz state
  let quizList = [];
  let quizIdx = 0;
  let quizScore = 0;

  // ---------- STORAGE ----------
  function getMasteredMap() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveMasteredMap(map) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function wordKey(deckId, word) {
    return `${deckId}::${word.toLowerCase().trim()}`;
  }

  // ---------- SPEECH & TOAST ----------
  function cleanSpeechText(text) {
    return String(text || "")
      .replace(/></g, ", opposite of ")
      .replace(/\bsb\b/gi, "somebody")
      .replace(/\bsth\b/gi, "something")
      .replace(/\(.*?\)/g, "")
      .trim();
  }

  function speakEnglish(text, rate = 0.94) {
    if (!("speechSynthesis" in window)) {
      showToast("Trình duyệt chưa hỗ trợ phát âm tự động.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleanSpeechText(text));
    utter.lang = "en-US";
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en-US/i.test(v.lang) && /Google|Samantha|Microsoft/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightTargetInSentence(sentence, rawWord) {
    let html = escapeHtml(sentence);
    const candidates = rawWord
      .split(/></)
      .map((s) => s.replace(/\(.*?\)/g, "").replace(/\bsb\b|\bsth\b/gi, "").trim())
      .filter((s) => s.length >= 3);

    candidates.forEach((term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const stem = term.length > 5 && !term.includes(" ") ? escaped.slice(0, -1) : escaped;
      const re = new RegExp(`(${stem}[a-z]*)`, "gi");
      html = html.replace(re, "<mark>$1</mark>");
    });
    return html;
  }

  // ---------- BUILD DECK OPTIONS ----------
  function populateDeckSelector() {
    const select = document.getElementById("fc-deck-select");
    select.innerHTML = "";

    decks.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = `${d.title} (${d.words.length} từ)`;
      select.appendChild(opt);
    });

    const allOpt = document.createElement("option");
    allOpt.value = "all";
    const totalCount = decks.reduce((sum, d) => sum + d.words.length, 0);
    allOpt.textContent = `📚 Tổng hợp tất cả (${totalCount} từ)`;
    select.appendChild(allOpt);

    const revOpt = document.createElement("option");
    revOpt.value = "review";
    revOpt.textContent = "🔥 Chỉ các từ chưa thuộc";
    select.appendChild(revOpt);

    const params = new URLSearchParams(window.location.search);
    const reqDeck = params.get("deck");
    if (reqDeck && Array.from(select.options).some((o) => o.value === reqDeck)) {
      currentDeckId = reqDeck;
    } else if (decks.length > 0) {
      currentDeckId = decks[0].id;
    }

    select.value = currentDeckId;
    select.addEventListener("change", () => {
      currentDeckId = select.value;
      const url = new URL(window.location.href);
      url.searchParams.set("deck", currentDeckId);
      window.history.replaceState({}, "", url.toString());
      loadDeck(currentDeckId);
    });
  }

  function loadDeck(deckId) {
    const map = getMasteredMap();
    let list = [];

    if (deckId === "all") {
      decks.forEach((d) => {
        d.words.forEach((w) => list.push({ ...w, deckId: d.id, deckTitle: d.title }));
      });
    } else if (deckId === "review") {
      decks.forEach((d) => {
        d.words.forEach((w) => {
          if (map[wordKey(d.id, w.word)] !== "known") {
            list.push({ ...w, deckId: d.id, deckTitle: d.title });
          }
        });
      });
    } else {
      const found = decks.find((d) => d.id === deckId) || decks[0];
      if (found) {
        list = found.words.map((w) => ({ ...w, deckId: found.id, deckTitle: found.title }));
        document.title = `${found.title} — Flashcard`;
      }
    }

    cards = list;
    currentIndex = 0;
    isFlipped = false;
    renderCurrentCard();
    renderListMode();
    initQuizMode();
  }

  // ---------- RENDER CURRENT FLASHCARD ----------
  function renderCurrentCard() {
    const cardEl = document.getElementById("fc-card");
    cardEl.classList.remove("flipped");
    isFlipped = false;

    const map = getMasteredMap();
    const total = cards.length;
    const masteredInDeck = cards.filter((c) => map[wordKey(c.deckId, c.word)] === "known").length;

    document.getElementById("fc-mastered-info").textContent = `Đã thuộc: ${masteredInDeck} / ${total}`;

    if (total === 0) {
      document.getElementById("fc-counter").textContent = "0 / 0";
      document.getElementById("fc-progress-fill").style.width = "100%";
      document.getElementById("card-stt").textContent = "🎉";
      document.getElementById("card-word").textContent = "Tuyệt vời!";
      document.getElementById("card-pos").textContent = "100%";
      document.getElementById("card-ipa").textContent = "Bạn đã thuộc hết các từ trong mục này";
      document.getElementById("card-meaning").textContent = "Hãy chọn bộ từ khác để tiếp tục ôn tập!";
      document.getElementById("card-example-en").textContent = "";
      document.getElementById("card-example-vi").textContent = "";
      document.getElementById("card-status-badge").style.display = "none";
      return;
    }

    const c = cards[currentIndex];
    const isKnown = map[wordKey(c.deckId, c.word)] === "known";

    document.getElementById("fc-counter").textContent = `Thẻ ${currentIndex + 1} / ${total}`;
    document.getElementById("fc-progress-fill").style.width = `${Math.round(((currentIndex + 1) / total) * 100)}%`;

    document.getElementById("card-stt").textContent = `#${c.stt || currentIndex + 1}`;
    document.getElementById("card-status-badge").style.display = isKnown ? "inline-flex" : "none";
    document.getElementById("card-word").textContent = c.word;
    document.getElementById("card-pos").textContent = c.pos || "";
    document.getElementById("card-ipa").textContent = c.ipa || "";

    document.getElementById("card-back-word").textContent = c.word;
    document.getElementById("card-back-ipa").textContent = c.ipa || "";
    document.getElementById("card-meaning").textContent = c.meaning;
    document.getElementById("card-example-en").innerHTML = highlightTargetInSentence(c.example, c.word);
    document.getElementById("card-example-vi").textContent = c.exampleVi || "";
  }

  function flipCard() {
    if (cards.length === 0) return;
    isFlipped = !isFlipped;
    document.getElementById("fc-card").classList.toggle("flipped", isFlipped);
  }

  function goNext() {
    if (cards.length === 0) return;
    currentIndex = (currentIndex + 1) % cards.length;
    renderCurrentCard();
  }

  function goPrev() {
    if (cards.length === 0) return;
    currentIndex = (currentIndex - 1 + cards.length) % cards.length;
    renderCurrentCard();
  }

  function markCard(status) {
    if (cards.length === 0) return;
    const c = cards[currentIndex];
    const map = getMasteredMap();
    map[wordKey(c.deckId, c.word)] = status;
    saveMasteredMap(map);

    if (status === "known") {
      showToast(`✓ Đã đánh dấu thuộc "${c.word}"`);
    } else {
      showToast(`🔁 Đã đưa "${c.word}" vào danh sách cần ôn lại`);
    }

    renderListMode();
    if (currentDeckId === "review" && status === "known") {
      cards.splice(currentIndex, 1);
      if (currentIndex >= cards.length) currentIndex = 0;
      renderCurrentCard();
    } else {
      goNext();
    }
  }

  // ---------- QUIZ MODE ----------
  function initQuizMode() {
    if (cards.length < 2) {
      document.getElementById("fq-word").textContent = "Cần ít nhất 2 từ để làm trắc nghiệm";
      document.getElementById("fq-ipa").textContent = "";
      document.getElementById("fq-options").innerHTML = "";
      return;
    }
    quizList = [...cards].sort(() => Math.random() - 0.5);
    quizIdx = 0;
    quizScore = 0;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const allPool = decks.flatMap((d) => d.words);
    const total = quizList.length;

    if (quizIdx >= total) {
      document.getElementById("fq-progress").textContent = "Hoàn thành!";
      document.getElementById("fq-score").textContent = `Đúng: ${quizScore}/${total}`;
      document.getElementById("fq-word").textContent = `🎉 Bạn đúng ${quizScore} / ${total} từ!`;
      document.getElementById("fq-ipa").textContent = "Bấm nút bên dưới để luyện thêm vòng nữa";
      document.getElementById("fq-options").innerHTML = `<button type="button" class="btn btn-primary" id="fq-restart">🔄 Làm lại bài trắc nghiệm</button>`;
      document.getElementById("fq-feedback").classList.remove("show");
      document.getElementById("fq-next-btn").style.display = "none";
      document.getElementById("fq-restart").onclick = initQuizMode;
      return;
    }

    const q = quizList[quizIdx];
    document.getElementById("fq-progress").textContent = `Câu ${quizIdx + 1} / ${total}`;
    document.getElementById("fq-score").textContent = `Đúng: ${quizScore}`;
    document.getElementById("fq-word").textContent = q.word;
    document.getElementById("fq-ipa").textContent = `${q.pos}  ${q.ipa}`;

    const distractors = allPool
      .filter((w) => w.meaning.toLowerCase() !== q.meaning.toLowerCase())
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.meaning);

    const choices = [q.meaning, ...distractors].sort(() => Math.random() - 0.5);
    const optWrap = document.getElementById("fq-options");
    const fb = document.getElementById("fq-feedback");
    const nextBtn = document.getElementById("fq-next-btn");

    fb.classList.remove("show");
    nextBtn.style.display = "none";

    optWrap.innerHTML = choices
      .map((ch) => `<button type="button" class="quiz-opt" data-val="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`)
      .join("");

    optWrap.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.val;
        optWrap.querySelectorAll(".quiz-opt").forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === q.meaning) b.classList.add("correct");
        });
        if (chosen === q.meaning) {
          quizScore++;
          document.getElementById("fq-score").textContent = `Đúng: ${quizScore}`;
          fb.innerHTML = `✅ <strong>Chính xác!</strong><br/>💬 ${escapeHtml(q.example)}<br/><span style="color:var(--text-muted);">${escapeHtml(q.exampleVi)}</span>`;
        } else {
          btn.classList.add("wrong");
          fb.innerHTML = `❌ <strong>Chưa đúng.</strong> Nghĩa đúng là: <strong>${escapeHtml(q.meaning)}</strong><br/>💬 ${escapeHtml(q.example)}`;
        }
        fb.classList.add("show");
        nextBtn.style.display = "inline-flex";
      });
    });

    document.getElementById("fq-speak").onclick = () => speakEnglish(q.word, 0.92);
    nextBtn.onclick = () => {
      quizIdx++;
      renderQuizQuestion();
    };
  }

  // ---------- LIST MODE ----------
  function renderListMode() {
    const map = getMasteredMap();
    const wrap = document.getElementById("fc-list-container");
    if (cards.length === 0) {
      wrap.innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">Không có từ nào trong danh sách này.</div>`;
      return;
    }

    wrap.innerHTML = cards
      .map((c, idx) => {
        const known = map[wordKey(c.deckId, c.word)] === "known";
        return `
          <div class="fc-list-item">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div class="word-strong">${idx + 1}. ${escapeHtml(c.word)} <span style="font-size:0.78rem; color:var(--violet); font-weight:500;">${escapeHtml(c.pos)}</span></div>
                <div class="ipa-text">${escapeHtml(c.ipa)}</div>
              </div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-soft btn-sm list-speak" data-word="${escapeHtml(c.word)}" style="min-height:32px; padding:4px 9px;">🔊</button>
                <button type="button" class="btn ${known ? "btn-emerald" : "btn-outline"} btn-sm list-toggle" data-idx="${idx}" style="min-height:32px; padding:4px 10px;">${known ? "✓ Đã thuộc" : "Chưa thuộc"}</button>
              </div>
            </div>
            <div style="font-weight:700; color:var(--emerald); margin-top:6px;">${escapeHtml(c.meaning)}</div>
            <div style="font-size:0.86rem; margin-top:4px;">${highlightTargetInSentence(c.example, c.word)}</div>
            <div style="font-size:0.82rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(c.exampleVi)}</div>
          </div>
        `;
      })
      .join("");

    wrap.querySelectorAll(".list-speak").forEach((btn) => {
      btn.addEventListener("click", () => speakEnglish(btn.dataset.word, 0.92));
    });

    wrap.querySelectorAll(".list-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = cards[Number(btn.dataset.idx)];
        const m = getMasteredMap();
        const k = wordKey(c.deckId, c.word);
        m[k] = m[k] === "known" ? "review" : "known";
        saveMasteredMap(m);
        renderCurrentCard();
        renderListMode();
      });
    });
  }

  // ---------- EVENT BINDINGS ----------
  function bindEvents() {
    const cardEl = document.getElementById("fc-card");
    cardEl.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      flipCard();
    });

    document.getElementById("btn-flip").addEventListener("click", flipCard);
    document.getElementById("btn-next").addEventListener("click", goNext);
    document.getElementById("btn-prev").addEventListener("click", goPrev);
    document.getElementById("btn-mark-known").addEventListener("click", () => markCard("known"));
    document.getElementById("btn-mark-review").addEventListener("click", () => markCard("review"));

    document.getElementById("btn-speak-normal").addEventListener("click", (e) => {
      e.stopPropagation();
      if (cards[currentIndex]) speakEnglish(cards[currentIndex].word, 0.94);
    });
    document.getElementById("btn-speak-slow").addEventListener("click", (e) => {
      e.stopPropagation();
      if (cards[currentIndex]) speakEnglish(cards[currentIndex].word, 0.7);
    });
    document.getElementById("btn-speak-example").addEventListener("click", (e) => {
      e.stopPropagation();
      if (cards[currentIndex]) speakEnglish(cards[currentIndex].example, 0.92);
    });

    // Shuffle
    document.getElementById("fc-shuffle-btn").addEventListener("click", () => {
      cards.sort(() => Math.random() - 0.5);
      currentIndex = 0;
      renderCurrentCard();
      renderListMode();
      showToast("🔀 Đã trộn ngẫu nhiên thứ tự thẻ!");
    });

    // Share / Copy Phone Link
    document.getElementById("fc-share-btn").addEventListener("click", () => {
      const shareUrl = window.location.href;
      if (navigator.share) {
        navigator
          .share({
            title: document.title,
            text: "Học Flashcard tiếng Anh trên điện thoại:",
            url: shareUrl
          })
          .catch(() => copyUrl(shareUrl));
      } else {
        copyUrl(shareUrl);
      }
    });

    function copyUrl(url) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(url)
          .then(() => showToast("🔗 Đã sao chép link bộ Flashcard này!"))
          .catch(() => fallbackCopy(url));
      } else {
        fallbackCopy(url);
      }
    }

    function fallbackCopy(url) {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("🔗 Đã sao chép link bộ Flashcard này!");
      } catch {
        showToast("Hãy sao chép đường link trên thanh địa chỉ trình duyệt.");
      }
      document.body.removeChild(ta);
    }

    // Mode tabs
    document.querySelectorAll(".fc-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        document.querySelectorAll(".fc-mode-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("mode-cards").style.display = mode === "cards" ? "block" : "none";
        document.getElementById("mode-quiz").style.display = mode === "quiz" ? "block" : "none";
        document.getElementById("mode-list").style.display = mode === "list" ? "block" : "none";
      });
    });

    // Touch swipe on mobile
    let touchStartX = 0;
    let touchStartY = 0;
    const stage = document.getElementById("fc-stage");
    stage.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goNext();
          else goPrev();
        }
      },
      { passive: true }
    );

    // Keyboard shortcuts on desktop
    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        flipCard();
      } else if (e.code === "ArrowRight") {
        goNext();
      } else if (e.code === "ArrowLeft") {
        goPrev();
      }
    });
  }

  // ---------- INIT ----------
  populateDeckSelector();
  bindEvents();
  loadDeck(currentDeckId);
})();

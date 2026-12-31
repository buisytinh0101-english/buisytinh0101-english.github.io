/* ============================================================
   ENGLISH HUB — MAIN PORTAL SCRIPT (index.html)
   ============================================================ */

(function () {
  const STORAGE_KEY = "english_hub_mastered_v1";
  const WRITING_DRAFT_KEY = "english_hub_writing_draft_v1";
  const CLASS_HW_KEY = "english_hub_class_hw_v1";

  const decks = window.VOCAB_DECKS || [];
  const grade10 = window.GRADE10_DATA || { units: [], quizzes: [] };
  const ielts = window.IELTS_DATA || {};

  // ---------- HELPERS ----------
  function getMasteredMap() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function wordKey(deckId, word) {
    return `${deckId}::${word.toLowerCase().trim()}`;
  }

  function getAllWordsFlat() {
    const out = [];
    decks.forEach((d) => {
      d.words.forEach((w) => {
        out.push({ ...w, deckId: d.id, deckTitle: d.title, deckDate: d.date });
      });
    });
    return out;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanSpeechText(text) {
    return String(text || "")
      .replace(/></g, ", opposite of ")
      .replace(/\bsb\b/gi, "somebody")
      .replace(/\bsth\b/gi, "something")
      .replace(/\(.*?\)/g, "")
      .trim();
  }

  function speakEnglish(text, rate = 0.95) {
    if (!("speechSynthesis" in window)) {
      showToast("Trình duyệt chưa hỗ trợ đọc âm thanh tự động.");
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
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function buildFlashcardUrl(deckId) {
    const url = new URL("flashcard.html", window.location.href);
    url.searchParams.set("deck", deckId);
    return url.href;
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Không thể tự sao chép, vui lòng copy thủ công.");
    }
    document.body.removeChild(ta);
  }

  // ---------- TAB NAVIGATION ----------
  function switchTab(tabName) {
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    const target = document.getElementById(`tab-${tabName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn, .mobile-nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-tab-jump], [data-tab-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const tab = el.dataset.tabJump || el.dataset.tabLink;
      if (tab) {
        e.preventDefault();
        switchTab(tab);
      }
    });
  });

  // ---------- STATS & DECK CARDS ----------
  function renderStatsAndDecks() {
    const masteredMap = getMasteredMap();
    const allWords = getAllWordsFlat();
    const totalWords = allWords.length;
    const masteredCount = allWords.filter((w) => masteredMap[wordKey(w.deckId, w.word)] === "known").length;
    const reviewCount = allWords.filter((w) => masteredMap[wordKey(w.deckId, w.word)] !== "known").length;
    const pct = totalWords ? Math.round((masteredCount / totalWords) * 100) : 0;

    document.getElementById("stat-total-words").textContent = totalWords;
    document.getElementById("stat-total-decks").textContent = `${decks.length} bộ thẻ hàng tuần`;
    document.getElementById("stat-mastered").textContent = masteredCount;
    document.getElementById("stat-mastered-pct").textContent = `${pct}% hoàn thành`;

    const allBadge = document.getElementById("all-words-count-badge");
    if (allBadge) allBadge.textContent = totalWords;

    const reviewBadge = document.getElementById("review-count-badge");
    if (reviewBadge) reviewBadge.textContent = reviewCount;

    if (decks.length > 0) {
      const heroBtn = document.getElementById("hero-latest-deck-btn");
      if (heroBtn) {
        heroBtn.href = `flashcard.html?deck=${encodeURIComponent(decks[0].id)}`;
        heroBtn.textContent = `📱 Học ngay: ${decks[0].title}`;
      }
    }

    const deckHtml = decks
      .map((deck) => {
        const count = deck.words.length;
        const done = deck.words.filter((w) => masteredMap[wordKey(deck.id, w.word)] === "known").length;
        const dPct = count ? Math.round((done / count) * 100) : 0;
        return `
          <article class="deck-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="pill pill-blue">${escapeHtml(deck.tag || deck.date)}</span>
                <span class="pill pill-emerald">${done}/${count} đã thuộc</span>
              </div>
              <h3 class="deck-title">${escapeHtml(deck.title)}</h3>
              <p class="deck-meta">${escapeHtml(deck.description || "")}</p>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${dPct}%;"></div>
              </div>
            </div>
            <div class="deck-actions">
              <a href="flashcard.html?deck=${encodeURIComponent(deck.id)}" class="btn btn-primary btn-sm">🃏 Mở Flashcard</a>
              <button type="button" class="btn btn-outline btn-sm copy-deck-link" data-deck-id="${escapeHtml(deck.id)}">🔗 Link ĐT</button>
            </div>
          </article>
        `;
      })
      .join("");

    document.getElementById("home-decks-grid").innerHTML = deckHtml;
    document.getElementById("vocab-decks-grid").innerHTML = deckHtml;

    document.querySelectorAll(".copy-deck-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = buildFlashcardUrl(btn.dataset.deckId);
        if (navigator.share) {
          navigator
            .share({
              title: "Flashcard Tiếng Anh",
              text: "Mở link này để học Flashcard từ vựng trên điện thoại:",
              url
            })
            .catch(() => copyText(url, "Đã sao chép link học trên điện thoại!"));
        } else {
          copyText(url, "Đã sao chép link học trên điện thoại!");
        }
      });
    });
  }

  // ---------- VOCAB SEARCH TABLE ----------
  function initVocabTable() {
    const filterEl = document.getElementById("vocab-deck-filter");
    const searchEl = document.getElementById("vocab-search-input");

    decks.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = `${d.title} (${d.words.length} từ)`;
      filterEl.appendChild(opt);
    });

    function renderRows() {
      const q = (searchEl.value || "").trim().toLowerCase();
      const deckFilter = filterEl.value;
      const all = getAllWordsFlat().filter((item) => {
        if (deckFilter !== "all" && item.deckId !== deckFilter) return false;
        if (!q) return true;
        return (
          item.word.toLowerCase().includes(q) ||
          item.meaning.toLowerCase().includes(q) ||
          item.ipa.toLowerCase().includes(q) ||
          item.example.toLowerCase().includes(q)
        );
      });

      const tbody = document.getElementById("vocab-table-body");
      if (all.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--text-muted);">Không tìm thấy từ vựng phù hợp.</td></tr>`;
        return;
      }

      tbody.innerHTML = all
        .map(
          (w) => `
          <tr>
            <td>
              <button type="button" class="btn btn-soft btn-sm speak-word-btn" data-speak="${escapeHtml(w.word)}" title="Nghe phát âm" style="min-width:38px; padding:6px 8px;">🔊</button>
            </td>
            <td>
              <div class="word-strong">${escapeHtml(w.word)} <span style="font-weight:500; font-size:0.8rem; color:var(--violet);">${escapeHtml(w.pos)}</span></div>
              <div class="ipa-text">${escapeHtml(w.ipa)}</div>
            </td>
            <td style="font-weight:600; color:var(--emerald);">${escapeHtml(w.meaning)}</td>
            <td>
              <div style="font-weight:500;">${escapeHtml(w.example)}</div>
              <div style="font-size:0.82rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(w.exampleVi)}</div>
            </td>
            <td><span class="pill pill-blue">${escapeHtml(w.deckDate)}</span></td>
          </tr>
        `
        )
        .join("");

      tbody.querySelectorAll(".speak-word-btn").forEach((btn) => {
        btn.addEventListener("click", () => speakEnglish(btn.dataset.speak, 0.92));
      });
    }

    searchEl.addEventListener("input", renderRows);
    filterEl.addEventListener("change", renderRows);
    renderRows();
  }

  // ---------- GRADE 10 HK1 ----------
  function renderGrade10() {
    const unitsEl = document.getElementById("grade10-units-list");
    unitsEl.innerHTML = grade10.units
      .map(
        (u, idx) => `
        <div class="unit-card ${idx === 0 ? "open" : ""}">
          <button type="button" class="unit-header">
            <div>
              <span class="pill pill-blue" style="margin-bottom:6px;">${escapeHtml(u.badge)}</span>
              <h3 style="font-size:1.05rem; font-weight:800;">${escapeHtml(u.title)}</h3>
              <p style="font-size:0.86rem; color:var(--text-secondary); margin-top:2px;">${escapeHtml(u.summary)}</p>
            </div>
            <span class="unit-chevron">▼</span>
          </button>
          <div class="unit-body">
            ${u.formulas
              .map(
                (f) => `
                <div class="formula-box">
                  <div style="font-weight:700; color:var(--text);">${escapeHtml(f.label)}</div>
                  <code class="formula-code">${escapeHtml(f.structure)}</code>
                  <div style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:4px;"><strong>Cách dùng:</strong> ${escapeHtml(f.usage)}</div>
                  <div style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:6px;"><strong>Dấu hiệu:</strong> ${escapeHtml(f.signals)}</div>
                  <div style="font-size:0.88rem; color:var(--primary); font-weight:600; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span>💬 ${escapeHtml(f.example)}</span>
                    <button type="button" class="btn btn-soft btn-sm g10-speak" data-text="${escapeHtml(f.example)}" style="min-height:28px; padding:3px 9px;">🔊 Nghe</button>
                  </div>
                </div>
              `
              )
              .join("")}
            <div class="tip-box">💡 ${escapeHtml(u.tip)}</div>
          </div>
        </div>
      `
      )
      .join("");

    unitsEl.querySelectorAll(".unit-header").forEach((hdr) => {
      hdr.addEventListener("click", () => {
        hdr.closest(".unit-card").classList.toggle("open");
      });
    });

    unitsEl.querySelectorAll(".g10-speak").forEach((btn) => {
      btn.addEventListener("click", () => speakEnglish(btn.dataset.text, 0.92));
    });

    renderGrade10Quiz();
  }

  function renderGrade10Quiz() {
    const listEl = document.getElementById("grade10-quiz-list");
    const scorePill = document.getElementById("g10-score-pill");
    let score = 0;
    const total = grade10.quizzes.length;
    scorePill.textContent = `Điểm: 0 / ${total}`;

    listEl.innerHTML = grade10.quizzes
      .map(
        (q, qi) => `
        <div class="quiz-item" data-qi="${qi}">
          <div style="margin-bottom:6px;"><span class="pill pill-violet">${escapeHtml(q.unit)}</span></div>
          <div class="quiz-q">Câu ${qi + 1}: ${escapeHtml(q.question)}</div>
          <div class="quiz-options">
            ${q.options
              .map(
                (opt, oi) =>
                  `<button type="button" class="quiz-opt" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}</button>`
              )
              .join("")}
          </div>
          <div class="quiz-explain" id="g10-exp-${qi}">💡 ${escapeHtml(q.explain)}</div>
        </div>
      `
      )
      .join("");

    listEl.querySelectorAll(".quiz-item").forEach((item) => {
      const qi = Number(item.dataset.qi);
      const quizObj = grade10.quizzes[qi];
      const opts = item.querySelectorAll(".quiz-opt");
      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.oi);
          opts.forEach((b) => (b.disabled = true));
          if (chosen === quizObj.answer) {
            btn.classList.add("correct");
            score++;
            scorePill.textContent = `Điểm: ${score} / ${total}`;
          } else {
            btn.classList.add("wrong");
            opts[quizObj.answer].classList.add("correct");
          }
          document.getElementById(`g10-exp-${qi}`).classList.add("show");
        });
      });
    });

    const resetBtn = document.getElementById("g10-reset-quiz");
    resetBtn.onclick = renderGrade10Quiz;
  }

  // ---------- IELTS 4 SKILLS ----------
  function renderIELTS() {
    // Sub-tab switching
    document.querySelectorAll("#ielts-subtabs .subtab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const skill = btn.dataset.skill;
        document.querySelectorAll("#ielts-subtabs .subtab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".ielts-panel").forEach((p) => p.classList.remove("active"));
        document.getElementById(`ielts-${skill}`).classList.add("active");
      });
    });

    // 1. Roadmap
    document.getElementById("ielts-roadmap").innerHTML = `
      <div class="grid-3" style="margin-bottom:18px;">
        ${(ielts.roadmap || [])
          .map(
            (r, i) => `
            <div class="card">
              <span class="pill ${i === 0 ? "pill-blue" : i === 1 ? "pill-amber" : "pill-emerald"}">${escapeHtml(r.phase)}</span>
              <h3 class="deck-title">${escapeHtml(r.target)}</h3>
              <p class="deck-meta">${escapeHtml(r.focus)}</p>
            </div>
          `
          )
          .join("")}
      </div>
      <div class="card">
        <h3 class="deck-title" style="margin-top:0;">Nguyên tắc vàng cho người ở Band 3.5–4.0</h3>
        <ul style="padding-left:18px; color:var(--text-secondary); font-size:0.92rem; display:grid; gap:8px; margin-top:8px;">
          <li><strong>Ưu tiên ĐÚNG trước khi HAY:</strong> Viết và nói câu đơn, câu ghép đúng thì và đủ chủ ngữ–động từ sẽ giúp bạn chạm mốc Band 5.0–5.5 nhanh nhất.</li>
          <li><strong>Học từ vựng kèm âm thanh &amp; câu ví dụ:</strong> Không học vẹt nghĩa đơn lẻ — luôn nghe IPA và đọc to câu mẫu trên Flashcard để phục vụ cả Listening lẫn Speaking.</li>
          <li><strong>Tận dụng kiến thức Lớp 10:</strong> Các chủ đề Lớp 10 (Gia đình, Môi trường, Âm nhạc, Cộng đồng, Phát minh) chính là những chủ đề quen thuộc nhất trong đề thi IELTS!</li>
        </ul>
      </div>
    `;

    // 2. Listening
    const listen = ielts.listening;
    document.getElementById("ielts-listening").innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <h3 class="deck-title" style="margin-top:0;">🎧 Chiến thuật IELTS Listening Part 1 &amp; 2 (Band 4.0 → 5.5)</h3>
        <ul style="padding-left:18px; color:var(--text-secondary); font-size:0.9rem; display:grid; gap:6px; margin-top:8px;">
          ${listen.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
      </div>
      <div class="grid-2">
        ${listen.drills
          .map(
            (d, di) => `
            <div class="card">
              <span class="pill pill-blue">Thực hành trực tiếp</span>
              <h3 class="deck-title">${escapeHtml(d.title)}</h3>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin:12px 0 14px;">
                <button type="button" class="btn btn-primary btn-sm listen-play" data-di="${di}" data-rate="0.92">▶️ Nghe chuẩn (1.0x)</button>
                <button type="button" class="btn btn-outline btn-sm listen-play" data-di="${di}" data-rate="0.76">🐢 Nghe chậm (0.75x)</button>
                <button type="button" class="btn btn-outline btn-sm listen-stop">⏹️ Dừng</button>
              </div>
              <div style="display:grid; gap:10px;">
                ${d.questions
                  .map(
                    (q, qi) => `
                    <div>
                      <label class="stat-label">${escapeHtml(q.label)}</label>
                      <input type="text" class="input listen-input" data-di="${di}" data-qi="${qi}" placeholder="${escapeHtml(q.placeholder)}" />
                      <div class="stat-sub listen-res" id="listen-res-${di}-${qi}"></div>
                    </div>
                  `
                  )
                  .join("")}
              </div>
              <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap;">
                <button type="button" class="btn btn-emerald btn-sm listen-check" data-di="${di}">✓ Chấm điểm</button>
                <button type="button" class="btn btn-soft btn-sm listen-toggle-script" data-di="${di}">📄 Xem kịch bản</button>
              </div>
              <div id="listen-script-${di}" class="quiz-explain" style="margin-top:12px;">
                <strong>Audio Script:</strong> ${escapeHtml(d.audioText)}<br/><br/>
                <strong>Tóm tắt tiếng Việt:</strong> ${escapeHtml(d.transcriptVi)}
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `;

    document.querySelectorAll(".listen-play").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = listen.drills[Number(btn.dataset.di)];
        speakEnglish(d.audioText, Number(btn.dataset.rate));
      });
    });
    document.querySelectorAll(".listen-stop").forEach((btn) => {
      btn.addEventListener("click", () => window.speechSynthesis && window.speechSynthesis.cancel());
    });
    document.querySelectorAll(".listen-toggle-script").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById(`listen-script-${btn.dataset.di}`).classList.toggle("show");
      });
    });
    document.querySelectorAll(".listen-check").forEach((btn) => {
      btn.addEventListener("click", () => {
        const di = Number(btn.dataset.di);
        const drill = listen.drills[di];
        let right = 0;
        drill.questions.forEach((q, qi) => {
          const input = document.querySelector(`.listen-input[data-di="${di}"][data-qi="${qi}"]`);
          const res = document.getElementById(`listen-res-${di}-${qi}`);
          const userVal = (input.value || "").trim().toLowerCase().replace(/\s+/g, "");
          const validList = q.answer.toLowerCase().split("|");
          if (validList.includes(userVal)) {
            right++;
            res.textContent = "✅ Chính xác!";
            res.style.color = "var(--emerald)";
          } else {
            res.textContent = `❌ Đáp án đúng: ${validList[0]}`;
            res.style.color = "var(--rose)";
          }
        });
        showToast(`Bạn trả lời đúng ${right}/${drill.questions.length} câu!`);
      });
    });

    // 3. Speaking
    const spk = ielts.speaking;
    document.getElementById("ielts-speaking").innerHTML = `
      <div class="timer-box">
        <div>
          <div style="font-size:0.8rem; opacity:0.8;">⏱️ Đồng hồ bấm giờ luyện nói IELTS</div>
          <div class="timer-display" id="spk-timer-display">01:00</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-glass btn-sm" id="spk-set-60">1 phút (Chuẩn bị)</button>
          <button type="button" class="btn btn-glass btn-sm" id="spk-set-120">2 phút (Part 2)</button>
          <button type="button" class="btn btn-white btn-sm" id="spk-start">▶️ Bắt đầu</button>
          <button type="button" class="btn btn-glass btn-sm" id="spk-reset">↺ Đặt lại</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <h3 class="deck-title" style="margin-top:0;">🗣️ ${escapeHtml(spk.formula.name)}</h3>
        <div class="grid-3" style="margin-top:10px;">
          ${spk.formula.steps
            .map((s) => `<div class="formula-box" style="margin-top:0; font-size:0.88rem; font-weight:600;">${escapeHtml(s)}</div>`)
            .join("")}
        </div>
      </div>

      <div class="grid-2">
        ${spk.topics
          .map(
            (t) => `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span class="pill pill-violet">${escapeHtml(t.part)}</span>
                <button type="button" class="btn btn-soft btn-sm spk-listen" data-text="${escapeHtml(t.sample)}">🔊 Nghe mẫu</button>
              </div>
              <h3 class="deck-title">${escapeHtml(t.topic)}</h3>
              <p style="font-weight:700; color:var(--primary); font-size:0.92rem; margin-bottom:10px;">Q: ${escapeHtml(t.question)}</p>
              <div class="formula-box" style="margin-top:0;">
                <div style="font-size:0.89rem; color:var(--text);">${escapeHtml(t.sample)}</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">
                ${t.usefulPhrases.map((p) => `<span class="pill pill-blue">${escapeHtml(p)}</span>`).join("")}
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `;

    // Speaking Timer Logic
    let spkSeconds = 60;
    let spkBase = 60;
    let spkInterval = null;
    const spkDisp = document.getElementById("spk-timer-display");

    function updateSpkDisplay() {
      const m = String(Math.floor(spkSeconds / 60)).padStart(2, "0");
      const s = String(spkSeconds % 60).padStart(2, "0");
      spkDisp.textContent = `${m}:${s}`;
    }

    document.getElementById("spk-set-60").onclick = () => {
      clearInterval(spkInterval);
      spkInterval = null;
      spkBase = 60;
      spkSeconds = 60;
      updateSpkDisplay();
    };
    document.getElementById("spk-set-120").onclick = () => {
      clearInterval(spkInterval);
      spkInterval = null;
      spkBase = 120;
      spkSeconds = 120;
      updateSpkDisplay();
    };
    document.getElementById("spk-reset").onclick = () => {
      clearInterval(spkInterval);
      spkInterval = null;
      spkSeconds = spkBase;
      updateSpkDisplay();
    };
    document.getElementById("spk-start").onclick = () => {
      if (spkInterval) {
        clearInterval(spkInterval);
        spkInterval = null;
        document.getElementById("spk-start").textContent = "▶️ Tiếp tục";
        return;
      }
      document.getElementById("spk-start").textContent = "⏸️ Tạm dừng";
      spkInterval = setInterval(() => {
        if (spkSeconds > 0) {
          spkSeconds--;
          updateSpkDisplay();
        } else {
          clearInterval(spkInterval);
          spkInterval = null;
          document.getElementById("spk-start").textContent = "▶️ Bắt đầu";
          showToast("⏰ Hết giờ luyện nói! Bạn làm tốt lắm!");
        }
      }, 1000);
    };

    document.querySelectorAll(".spk-listen").forEach((btn) => {
      btn.addEventListener("click", () => speakEnglish(btn.dataset.text, 0.9));
    });

    // 4. Reading
    const read = ielts.reading;
    document.getElementById("ielts-reading").innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <h3 class="deck-title" style="margin-top:0;">📖 Chiến thuật làm bài IELTS Reading cơ bản</h3>
        <ul style="padding-left:18px; color:var(--text-secondary); font-size:0.9rem; display:grid; gap:6px; margin-top:8px;">
          ${read.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
      </div>

      <div class="passage-box">
        <span class="pill pill-emerald" style="margin-bottom:8px;">${escapeHtml(read.passage.level)}</span>
        <h3 style="font-size:1.15rem; font-weight:800; margin-bottom:12px;">${escapeHtml(read.passage.title)}</h3>
        ${read.passage.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>

      <div id="reading-quiz-wrap">
        ${read.passage.questions
          .map(
            (q, qi) => `
            <div class="quiz-item" data-rqi="${qi}">
              <div class="quiz-q">${escapeHtml(q.q)}</div>
              <div class="quiz-options" style="grid-template-columns: repeat(3, 1fr);">
                ${q.options
                  .map((o, oi) => `<button type="button" class="quiz-opt" data-oi="${oi}">${escapeHtml(o)}</button>`)
                  .join("")}
              </div>
              <div class="quiz-explain" id="read-exp-${qi}">💡 ${escapeHtml(q.explain)}</div>
            </div>
          `
          )
          .join("")}
      </div>
    `;

    document.querySelectorAll("#reading-quiz-wrap .quiz-item").forEach((item) => {
      const qi = Number(item.dataset.rqi);
      const qObj = read.passage.questions[qi];
      const opts = item.querySelectorAll(".quiz-opt");
      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.oi);
          opts.forEach((b) => (b.disabled = true));
          if (chosen === qObj.answer) {
            btn.classList.add("correct");
          } else {
            btn.classList.add("wrong");
            opts[qObj.answer].classList.add("correct");
          }
          document.getElementById(`read-exp-${qi}`).classList.add("show");
        });
      });
    });

    // 5. Writing
    const wrt = ielts.writing;
    const savedDraft = localStorage.getItem(WRITING_DRAFT_KEY) || "";
    document.getElementById("ielts-writing").innerHTML = `
      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card">
          <h3 class="deck-title" style="margin-top:0;">❌ 3 lỗi viết câu hay mất điểm nhất (Band 3.5–4.0)</h3>
          <div style="display:grid; gap:10px; margin-top:10px;">
            ${wrt.commonMistakes
              .map(
                (m) => `
                <div class="formula-box" style="margin-top:0;">
                  <div style="color:var(--rose); font-size:0.86rem;">❌ ${escapeHtml(m.wrong)}</div>
                  <div style="color:var(--emerald); font-weight:700; font-size:0.88rem; margin:3px 0;">✅ ${escapeHtml(m.right)}</div>
                  <div style="font-size:0.82rem; color:var(--text-secondary);">${escapeHtml(m.note)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="card">
          <h3 class="deck-title" style="margin-top:0;">📊 Từ vựng cốt lõi cho Writing Task 1</h3>
          <div style="display:grid; gap:10px; margin-top:10px;">
            ${wrt.task1Words
              .map(
                (tw) => `
                <div class="formula-box" style="margin-top:0;">
                  <div style="font-weight:700; font-size:0.88rem; color:var(--primary);">${escapeHtml(tw.group)}</div>
                  <div style="font-size:0.88rem; margin-top:2px;">${escapeHtml(tw.words)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px; border-color: var(--primary-border); background: var(--primary-soft);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <span class="pill pill-violet">Mới cập nhật tuần này</span>
            <h3 class="deck-title" style="margin-bottom:2px;">📝 ${(wrt.weeklyAssignments && wrt.weeklyAssignments[0]) ? escapeHtml(wrt.weeklyAssignments[0].weekLabel + " — " + wrt.weeklyAssignments[0].taskType) : "Bài tập viết Task 2 tuần này"}</h3>
            <p class="deck-meta">Có sẵn dàn ý 4 đoạn, từ vựng gợi ý, đồng hồ 40 phút, bộ đếm từ và bài mẫu tham khảo.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="jump-to-writing-hw">Làm bài tập viết ngay →</button>
        </div>
      </div>

      <div class="card">
        <span class="pill pill-violet">Thực hành Writing Task 2 cơ bản</span>
        <h3 class="deck-title">${escapeHtml(wrt.task2Template.topic)}</h3>
        <div class="formula-box" style="margin-bottom:14px;">
          <div style="font-weight:700; margin-bottom:6px;">Khung dàn bài 4 đoạn gợi ý:</div>
          <ul style="padding-left:18px; font-size:0.88rem; color:var(--text-secondary); display:grid; gap:5px;">
            ${wrt.task2Template.outline.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}
          </ul>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:8px;">
          <label class="stat-label" for="writing-editor" style="margin:0;">Bài viết của bạn (tự động lưu trên máy):</label>
          <span class="pill pill-blue" id="word-counter-pill">0 từ (Mục tiêu luyện tập: 120–180 từ)</span>
        </div>
        <textarea id="writing-editor" class="textarea" rows="8" placeholder="Viết đoạn văn tiếng Anh của bạn tại đây... VD: Nowadays, smartphones have become very popular among high school students...">${escapeHtml(savedDraft)}</textarea>
      </div>
    `;

    const jumpHwBtn = document.getElementById("jump-to-writing-hw");
    if (jumpHwBtn) {
      jumpHwBtn.addEventListener("click", () => switchTab("writing-hw"));
    }

    const editor = document.getElementById("writing-editor");
    const counterPill = document.getElementById("word-counter-pill");
    function updateWordCount() {
      const txt = editor.value.trim();
      const count = txt ? txt.split(/\s+/).length : 0;
      counterPill.textContent = `${count} từ (Mục tiêu luyện tập: 120–180 từ)`;
      counterPill.className = count >= 120 ? "pill pill-emerald" : "pill pill-blue";
      localStorage.setItem(WRITING_DRAFT_KEY, editor.value);
    }
    editor.addEventListener("input", updateWordCount);
    updateWordCount();

    // 6. Dedicated Top-level Writing Homework Tab & Home Banners
    renderWritingHomework(wrt.weeklyAssignments || []);
    renderClassHomeworkBanner();
    renderHomeWritingSpotlight(wrt.weeklyAssignments || []);
  }

  function renderClassHomeworkBanner() {
    const wrap = document.getElementById("home-class-hw-banner");
    const hwList = ielts.classHomework || [];
    if (!wrap || !hwList.length) return;

    let selectedHwIdx = 0;
    let doneMap = {};
    try {
      doneMap = JSON.parse(localStorage.getItem(CLASS_HW_KEY) || "{}");
    } catch {
      doneMap = {};
    }

    function paintBanner() {
      const currentHw = hwList[selectedHwIdx];
      const total = currentHw.items.length;
      const completed = currentHw.items.filter((it) => doneMap[`${currentHw.id}::${it.id}`]).length;
      const pct = total ? Math.round((completed / total) * 100) : 0;

      const weekSelectHtml =
        hwList.length > 1
          ? `<select id="class-hw-week-select" class="select" style="width:auto; min-width:170px; padding:6px 10px; font-size:0.82rem; font-weight:600;">
              ${hwList.map((h, i) => `<option value="${i}" ${i === selectedHwIdx ? "selected" : ""}>📅 BTVN ${escapeHtml(h.date)}${i === 0 ? " (Mới nhất)" : ""}</option>`).join("")}
             </select>`
          : "";

      wrap.innerHTML = `
        <section class="hw-banner" aria-label="Bài tập lớp học IELTS hàng tuần">
          <div class="hw-banner-head">
            <div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:6px; align-items:center;">
                <span class="pill pill-amber">📢 ${escapeHtml(currentHw.source)}</span>
                <span class="pill pill-blue">📅 Cập nhật: ${escapeHtml(currentHw.date)}</span>
              </div>
              <h2 style="font-size:1.2rem; font-weight:800; color:var(--text); letter-spacing:-0.01em;">
                📋 ${escapeHtml(currentHw.title)}
              </h2>
              <p style="font-size:0.86rem; color:var(--text-secondary); margin-top:2px;">
                Tích vào từng mục khi hoàn thành để theo dõi tiến độ BTVN hàng tuần của lớp.
              </p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
              ${weekSelectHtml}
              <span class="pill ${completed === total ? "pill-emerald" : "pill-amber"}" style="font-size:0.82rem;">
                ${completed === total ? "🎉" : "✅"} ${completed} / ${total} hoàn thành (${pct}%)
              </span>
            </div>
          </div>

          <div class="progress-bar" style="margin-top:0; margin-bottom:12px; height:9px;">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>

          <div class="hw-banner-list">
            ${currentHw.items
              .map((it) => {
                const key = `${currentHw.id}::${it.id}`;
                const checked = Boolean(doneMap[key]);
                const linksHtml = (it.links || [])
                  .map(
                    (lk) =>
                      `<a href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="min-height:34px;">${escapeHtml(lk.label)} ↗</a>`
                  )
                  .join("");
                const tabBtnHtml = it.actionTab
                  ? `<button type="button" class="btn btn-soft btn-sm hw-jump-tab" data-jump-tab="${escapeHtml(it.actionTab)}" style="min-height:34px;">${escapeHtml(it.actionLabel)}</button>`
                  : "";

                return `
                  <div class="hw-task-item ${checked ? "done" : ""}">
                    <input type="checkbox" class="hw-task-check" data-hw-key="${escapeHtml(key)}" ${checked ? "checked" : ""} aria-label="${escapeHtml(it.text)}" />
                    <div class="hw-task-body">
                      <div class="hw-task-text">${escapeHtml(it.text)}</div>
                      ${it.note ? `<div class="hw-task-sub">${escapeHtml(it.note)}</div>` : ""}
                      ${linksHtml || tabBtnHtml ? `<div class="hw-task-links">${linksHtml}${tabBtnHtml}</div>` : ""}
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>
      `;

      const weekSel = document.getElementById("class-hw-week-select");
      if (weekSel) {
        weekSel.addEventListener("change", () => {
          selectedHwIdx = Number(weekSel.value);
          paintBanner();
        });
      }

      wrap.querySelectorAll(".hw-task-check").forEach((chk) => {
        chk.addEventListener("change", () => {
          doneMap[chk.dataset.hwKey] = chk.checked;
          localStorage.setItem(CLASS_HW_KEY, JSON.stringify(doneMap));
          paintBanner();
          const activeHw = hwList[selectedHwIdx];
          const nowDone = activeHw.items.filter((it) => doneMap[`${activeHw.id}::${it.id}`]).length;
          if (nowDone === activeHw.items.length) {
            showToast("🎉 Xuất sắc! Bạn đã hoàn thành tất cả BTVN tuần này!");
          }
        });
      });

      wrap.querySelectorAll(".hw-jump-tab").forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
      });
    }

    paintBanner();
  }

  function renderHomeWritingSpotlight(assignments) {
    const spot = document.getElementById("home-writing-spotlight");
    if (!spot || !assignments.length) return;

    const latest = assignments[0];
    const draftKey = `english_hub_hw_draft_${latest.id}`;
    const saved = (localStorage.getItem(draftKey) || "").trim();
    const wordCount = saved ? saved.split(/\s+/).length : 0;

    spot.innerHTML = `
      <div class="card" style="border-left: 5px solid var(--violet); background: linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
          <div style="flex:1; min-width:240px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="pill pill-violet">📝 Bài tập viết tuần này</span>
              <span class="pill pill-blue">${escapeHtml(latest.taskType)}</span>
              <span class="pill ${wordCount >= latest.targetWords ? "pill-emerald" : "pill-amber"}">Đã viết: ${wordCount} / ${latest.targetWords} từ</span>
            </div>
            <h3 style="font-size:1.05rem; font-weight:800; color:var(--text); margin-bottom:4px;">${escapeHtml(latest.prompt)}</h3>
            <p style="font-size:0.86rem; color:var(--text-secondary);">${escapeHtml(latest.promptVi)}</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-self:center;">
            <button type="button" class="btn btn-primary btn-sm" id="home-open-writing-hw">✍️ Làm bài viết ngay →</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("home-open-writing-hw").addEventListener("click", () => switchTab("writing-hw"));
  }

  function renderWritingHomework(assignments) {
    const container = document.getElementById("writing-homework-root");
    if (!container) return;

    if (!assignments.length) {
      container.innerHTML = `<div class="card">Chưa có bài tập viết nào.</div>`;
      return;
    }

    let selectedIdx = 0;
    let hwTimerInterval = null;
    let hwSeconds = (assignments[0].timeMinutes || 40) * 60;

    function renderCurrentAssignment() {
      clearInterval(hwTimerInterval);
      hwTimerInterval = null;

      const task = assignments[selectedIdx];
      hwSeconds = (task.timeMinutes || 40) * 60;
      const draftKey = `english_hub_hw_draft_${task.id}`;
      const savedEssay = localStorage.getItem(draftKey) || "";

      const selectorHtml =
        assignments.length > 1
          ? `
            <div style="margin-bottom:14px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <label class="stat-label" for="hw-task-select" style="margin:0;">Chọn đề bài tập viết:</label>
              <select id="hw-task-select" class="select" style="max-width:380px;">
                ${assignments
                  .map((a, idx) => `<option value="${idx}" ${idx === selectedIdx ? "selected" : ""}>${escapeHtml(a.weekLabel)} — ${escapeHtml(a.taskType)}</option>`)
                  .join("")}
              </select>
            </div>
          `
          : "";

      container.innerHTML = `
        ${selectorHtml}

        <!-- PROMPT HERO CARD -->
        <div class="card" style="margin-bottom:18px; border-left: 5px solid var(--primary);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <span class="pill pill-blue">📅 ${escapeHtml(task.weekLabel)}</span>
            <span class="pill pill-violet">${escapeHtml(task.taskType)}</span>
          </div>
          <h3 style="font-size:1.15rem; font-weight:800; line-height:1.45; color:var(--text); margin-bottom:8px;">
            ${escapeHtml(task.prompt)}
          </h3>
          <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:12px;">
            <strong>Dịch đề:</strong> ${escapeHtml(task.promptVi)}
          </p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-soft btn-sm" id="hw-speak-prompt">🔊 Nghe đọc đề bài</button>
            ${task.docUrl ? `<a href="${escapeHtml(task.docUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">📄 Mở Google Docs nộp bài (${escapeHtml(task.docLabel || "Tab HW")}) ↗</a>` : ""}
            <span class="pill pill-amber">⏱️ Thời gian chuẩn: ${task.timeMinutes} phút</span>
            <span class="pill pill-emerald">✍️ Mục tiêu: ${task.minStarterWords}–${task.targetWords}+ từ</span>
          </div>
        </div>

        <!-- TIMER BAR -->
        <div class="timer-box">
          <div>
            <div style="font-size:0.8rem; opacity:0.8;">⏱️ Đồng hồ làm bài IELTS Writing Task 2</div>
            <div class="timer-display" id="hw-timer-display">${String(task.timeMinutes).padStart(2, "0")}:00</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-white btn-sm" id="hw-timer-toggle">▶️ Bắt đầu tính giờ</button>
            <button type="button" class="btn btn-glass btn-sm" id="hw-timer-reset">↺ Đặt lại ${task.timeMinutes} phút</button>
          </div>
        </div>

        <!-- OUTLINE & VOCABULARY -->
        <div class="grid-2" style="margin-bottom:18px;">
          <div class="card">
            <h3 class="deck-title" style="margin-top:0;">🧭 Dàn ý 4 đoạn &amp; Câu mở đầu gợi ý</h3>
            <div style="display:grid; gap:10px; margin-top:10px;">
              ${task.outline
                .map(
                  (o) => `
                  <div class="formula-box" style="margin-top:0;">
                    <div style="font-weight:700; color:var(--primary); font-size:0.9rem;">${escapeHtml(o.part)}</div>
                    <div style="font-size:0.84rem; color:var(--text-secondary); margin:4px 0;">${escapeHtml(o.guide)}</div>
                    <div style="font-size:0.84rem; background:#fff; border:1px dashed var(--primary-border); border-radius:8px; padding:7px 10px; color:var(--text);">
                      <em>Gợi ý:</em> "${escapeHtml(o.starter)}"
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
          </div>

          <div class="card">
            <h3 class="deck-title" style="margin-top:0;">💡 Từ vựng ghi điểm nên dùng trong bài</h3>
            <p class="deck-meta" style="margin-bottom:10px;">Kết hợp nhiều từ bạn đã học trong Flashcard hàng tuần — bấm 🔊 để nghe cách đọc.</p>
            <div style="display:grid; gap:8px;">
              ${task.vocabSuggestions
                .map(
                  (v) => `
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; background:var(--surface-soft); border:1px solid var(--border); border-radius:10px;">
                    <div>
                      <div style="font-weight:700; color:var(--primary); font-size:0.88rem;">${escapeHtml(v.en)}</div>
                      <div style="font-size:0.8rem; color:var(--text-secondary);">${escapeHtml(v.vi)}</div>
                    </div>
                    <button type="button" class="btn btn-soft btn-sm hw-vocab-speak" data-word="${escapeHtml(v.en)}" style="min-height:30px; padding:4px 9px;">🔊</button>
                  </div>
                `
                )
                .join("")}
            </div>
          </div>
        </div>

        <!-- WRITING WORKSPACE -->
        <div class="card" style="margin-bottom:18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <div>
              <h3 class="deck-title" style="margin:0;">✍️ Khung viết bài của bạn</h3>
              <div class="stat-sub">Bài viết được tự động lưu trên trình duyệt để bạn có thể viết tiếp bất cứ lúc nào.</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <span class="pill pill-blue" id="hw-word-count">0 / ${task.targetWords} từ</span>
              <span class="pill pill-violet" id="hw-para-count">0 đoạn</span>
            </div>
          </div>

          <textarea id="hw-essay-input" class="textarea" rows="11" placeholder="Bắt đầu viết bài Task 2 của bạn tại đây (nên xuống dòng trống giữa mỗi đoạn)...">${escapeHtml(savedEssay)}</textarea>

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
            <button type="button" class="btn btn-primary btn-sm" id="hw-copy-essay">📋 Sao chép bài viết</button>
            <button type="button" class="btn btn-soft btn-sm" id="hw-toggle-sample">👀 Xem bài mẫu tham khảo</button>
            <button type="button" class="btn btn-outline btn-sm" id="hw-clear-essay">🗑️ Xóa nháp</button>
          </div>

          <!-- CHECKLIST -->
          <div class="formula-box" style="margin-top:14px;">
            <div style="font-weight:700; margin-bottom:8px;">✅ Checklist tự kiểm tra trước khi nộp bài:</div>
            <div style="display:grid; gap:6px;">
              ${task.checklist
                .map(
                  (item, ci) => `
                  <label style="display:flex; align-items:flex-start; gap:8px; font-size:0.86rem; color:var(--text-secondary); cursor:pointer;">
                    <input type="checkbox" style="margin-top:4px; accent-color:var(--emerald);" id="hw-chk-${ci}" />
                    <span>${escapeHtml(item)}</span>
                  </label>
                `
                )
                .join("")}
            </div>
          </div>
        </div>

        <!-- SAMPLE ESSAY (HIDDEN BY DEFAULT) -->
        <div id="hw-sample-card" class="card" style="display:none; background:#fffdf7; border-color:var(--amber-border);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <div>
              <span class="pill pill-emerald">Bài mẫu tham khảo • ${escapeHtml(task.sampleBand)}</span>
              <h3 class="deck-title" style="margin-bottom:0;">Model Answer (Hãy tự viết xong trước khi xem nhé!)</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="hw-speak-sample">🔊 Nghe đọc bài mẫu</button>
          </div>
          <div style="font-size:0.94rem; line-height:1.8; color:var(--text); white-space:pre-line; margin-top:10px;">${escapeHtml(task.sampleEssay)}</div>
        </div>
      `;

      // Bind selector
      const sel = document.getElementById("hw-task-select");
      if (sel) {
        sel.addEventListener("change", () => {
          selectedIdx = Number(sel.value);
          renderCurrentAssignment();
        });
      }

      // Audio buttons
      document.getElementById("hw-speak-prompt").onclick = () => speakEnglish(task.prompt, 0.9);
      document.getElementById("hw-speak-sample").onclick = () => speakEnglish(task.sampleEssay, 0.9);
      container.querySelectorAll(".hw-vocab-speak").forEach((b) => {
        b.addEventListener("click", () => speakEnglish(b.dataset.word, 0.9));
      });

      // Timer controls
      const disp = document.getElementById("hw-timer-display");
      const toggleBtn = document.getElementById("hw-timer-toggle");
      function updateHwTimer() {
        const m = String(Math.floor(hwSeconds / 60)).padStart(2, "0");
        const s = String(hwSeconds % 60).padStart(2, "0");
        disp.textContent = `${m}:${s}`;
      }
      toggleBtn.onclick = () => {
        if (hwTimerInterval) {
          clearInterval(hwTimerInterval);
          hwTimerInterval = null;
          toggleBtn.textContent = "▶️ Tiếp tục";
          return;
        }
        toggleBtn.textContent = "⏸️ Tạm dừng";
        hwTimerInterval = setInterval(() => {
          if (hwSeconds > 0) {
            hwSeconds--;
            updateHwTimer();
          } else {
            clearInterval(hwTimerInterval);
            hwTimerInterval = null;
            toggleBtn.textContent = "▶️ Bắt đầu tính giờ";
            showToast("⏰ Hết 40 phút! Hãy rà soát lại bài viết theo checklist nhé!");
          }
        }, 1000);
      };
      document.getElementById("hw-timer-reset").onclick = () => {
        clearInterval(hwTimerInterval);
        hwTimerInterval = null;
        hwSeconds = (task.timeMinutes || 40) * 60;
        toggleBtn.textContent = "▶️ Bắt đầu tính giờ";
        updateHwTimer();
      };

      // Word & paragraph counter
      const essayInput = document.getElementById("hw-essay-input");
      const wordPill = document.getElementById("hw-word-count");
      const paraPill = document.getElementById("hw-para-count");
      function updateStats() {
        const raw = essayInput.value.trim();
        const words = raw ? raw.split(/\s+/).length : 0;
        const paras = raw ? raw.split(/\n\s*\n+/).filter((p) => p.trim()).length : 0;
        wordPill.textContent = `${words} / ${task.targetWords} từ`;
        wordPill.className = words >= task.targetWords ? "pill pill-emerald" : words >= task.minStarterWords ? "pill pill-amber" : "pill pill-blue";
        paraPill.textContent = `${paras} đoạn`;
        localStorage.setItem(draftKey, essayInput.value);
        renderHomeWritingSpotlight(assignments);
      }
      essayInput.addEventListener("input", updateStats);
      updateStats();

      // Copy, sample toggle, clear
      document.getElementById("hw-copy-essay").onclick = () => {
        const text = essayInput.value.trim();
        if (!text) {
          showToast("Bạn chưa nhập nội dung bài viết!");
          return;
        }
        copyText(text, "📋 Đã sao chép bài viết! Bạn có thể dán gửi giáo viên hoặc gửi mình chấm chữa.");
      };
      document.getElementById("hw-toggle-sample").onclick = () => {
        const card = document.getElementById("hw-sample-card");
        const isHidden = card.style.display === "none";
        card.style.display = isHidden ? "block" : "none";
        document.getElementById("hw-toggle-sample").textContent = isHidden ? "🙈 Ẩn bài mẫu" : "👀 Xem bài mẫu tham khảo";
        if (isHidden) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      document.getElementById("hw-clear-essay").onclick = () => {
        if (!essayInput.value.trim()) return;
        if (confirm("Bạn có chắc muốn xóa toàn bộ bản nháp bài viết này không?")) {
          essayInput.value = "";
          updateStats();
          showToast("Đã xóa bản nháp bài viết.");
        }
      };
    }

    renderCurrentAssignment();
  }

  // ---------- GITHUB DECK GENERATOR ----------
  function initGenerator() {
    const idEl = document.getElementById("gen-id");
    const titleEl = document.getElementById("gen-title");
    const tagEl = document.getElementById("gen-tag");
    const linesEl = document.getElementById("gen-lines");
    const outEl = document.getElementById("gen-output");
    const previewLinkEl = document.getElementById("gen-preview-link");

    document.getElementById("gen-build-btn").addEventListener("click", () => {
      const id = (idEl.value || "2027-01-05").trim().replace(/\s+/g, "-");
      const title = (titleEl.value || "Tuần mới — Từ vựng").trim();
      const tag = (tagEl.value || "Từ vựng mới").trim();
      const rawLines = (linesEl.value || "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      if (rawLines.length === 0) {
        showToast("Hãy nhập ít nhất 1 dòng từ vựng trước nhé!");
        return;
      }

      const words = rawLines.map((line, idx) => {
        const parts = line.split("|").map((p) => p.trim());
        return {
          stt: idx + 1,
          word: parts[0] || "",
          ipa: parts[1] || "",
          pos: parts[2] || "(n)",
          meaning: parts[3] || "",
          example: parts[4] || "",
          exampleVi: parts[5] || ""
        };
      });

      const deckObj = {
        id,
        title,
        date: id,
        tag: `${tag} • ${words.length} từ`,
        description: `Bộ ${words.length} từ vựng cập nhật cho ${title}.`,
        words
      };

      const snippet = JSON.stringify(deckObj, null, 2) + ",";
      outEl.textContent = snippet;
      previewLinkEl.textContent = `Link điện thoại: flashcard.html?deck=${id}`;
      showToast(`Đã tạo mã cho ${words.length} từ vựng!`);
    });

    document.getElementById("gen-copy-btn").addEventListener("click", () => {
      copyText(outEl.textContent, "Đã sao chép đoạn mã! Dán vào đầu file js/data-vocab.js trên GitHub.");
    });
  }

  // ---------- INIT ----------
  renderStatsAndDecks();
  initVocabTable();
  renderGrade10();
  renderIELTS();
  initGenerator();

  // Refresh progress when user returns from flashcard.html
  window.addEventListener("focus", renderStatsAndDecks);
})();

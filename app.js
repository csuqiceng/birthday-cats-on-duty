/**
 * ============================================================================
 * 🐾 方案 E：《今天，猫替我值班》· 全景滑动探索 + 记忆碎片拼图录音画主控
 * ============================================================================
 */
(function () {
  "use strict";

  const CFG = window.CATS_ON_DUTY_CONFIG;
  if (!CFG) return;

  const sound = new window.HomeSoundEngine(CFG);

  /* ----------------------------- 状态管理 ----------------------------- */
  const state = {
    phase: "opening", // "opening" | "exploring" | "finale"
    visitedIds: new Set(),
    glowstickPresented: false,
    glowstickAnimating: false,
    cardRevealed: false,
    currentItem: null,
    currentSpotIsNew: false,
    lastOriginPoint: null,
    returnToCardAfterMemory: false,
    showingBonusPhoto: false,
    kitchenClickCount: 0,
    blackClickCount: 0,
    cakeClickCount: 0,
    greyGuardClicks: 0,
    greyAfterClicks: 0,
    candleBlown: false,
    assemblyTimers: [],
    whisperHideTimer: null,
    hasInteractedPan: false,
    // 语音播放状态
    voiceSrc: (CFG.birthdayCard.voiceMessage.audioSrc || "").trim(),
    hasRealVoice: false,
    isVoicePlaying: false,
    fallbackTimer: null
  };

  /* ----------------------------- DOM 引用 ----------------------------- */
  const $ = (id) => document.getElementById(id);

  const el = {
    viewport: $("panoramaViewport"),
    sceneCanvas: $("sceneCanvas"),
    panLeftBtn: $("panLeftBtn"),
    panRightBtn: $("panRightBtn"),
    panGuide: $("panGuide"),
    panThumb: $("panThumb"),

    whisper: $("catWhisper"),
    whisperSpeaker: $("whisperSpeaker"),
    whisperText: $("whisperText"),
    btnSoundToggle: $("btnSoundToggle"),
    btnReset: $("btnReset"),
    shardTrayBtn: $("shardTrayBtn"),
    shardCount: $("shardCount"),
    miniGridDots: Array.from(document.querySelectorAll("[data-shard-dot]")),
    flyingShardLayer: $("flyingShardLayer"),

    kitchenDoorBtn: $("kitchenDoorBtn"),
    blackCatBtn: $("blackCatBtn"),
    greyCatBtn: $("greyCatBtn"),
    tuckedNoteBtn: $("tuckedNoteBtn"),
    tableCardBtn: $("tableCardBtn"),
    memorySpots: Array.from(document.querySelectorAll(".memory-spot")),

    // 纸条弹窗
    noteModal: $("noteModal"),
    noteTitle: $("noteTitle"),
    noteBody: $("noteBody"),
    noteSignoff: $("noteSignoff"),
    btnAcceptNote: $("btnAcceptNote"),

    // 实况弹窗
    memoryModal: $("memoryModal"),
    memoryCard: $("memoryCard"),
    memoryTag: $("memoryTag"),
    memoryLocation: $("memoryLocation"),
    memoryVideo: $("memoryVideo"),
    memoryBonusImg: $("memoryBonusImg"),
    memoryCaption: $("memoryCaption"),
    memoryStory: $("memoryStory"),
    shardDropBanner: $("shardDropBanner"),
    shardDropThumb: $("shardDropThumb"),
    shardDropTitle: $("shardDropTitle"),
    shardDropSub: $("shardDropSub"),
    btnCloseMemory: $("btnCloseMemory"),
    btnPutBack: $("btnPutBack"),
    btnVideoPlayPause: $("btnVideoPlayPause"),
    btnVideoSound: $("btnVideoSound"),
    btnBonusToggle: $("btnBonusToggle"),

    // 碎片进度抽屉弹窗
    puzzleDrawerModal: $("puzzleDrawerModal"),
    btnCloseDrawer: $("btnCloseDrawer"),
    drawerTitle: $("drawerTitle"),
    drawerGrid: $("drawerGrid"),
    drawerHints: $("drawerHints"),
    btnDrawerAssemble: $("btnDrawerAssemble"),
    btnDrawerKeepLooking: $("btnDrawerKeepLooking"),

    // 拍立得胶片相册弹窗 & 生日蛋糕彩蛋
    propPolaroid: $("propPolaroid"),
    propCake: $("propCake"),
    filmModal: $("filmModal"),
    btnCloseFilm: $("btnCloseFilm"),
    filmGalleryTitle: $("filmGalleryTitle"),
    filmCounter: $("filmCounter"),
    polaroidSheet: $("polaroidSheet"),
    filmActiveImg: $("filmActiveImg"),
    filmActiveCode: $("filmActiveCode"),
    btnFilmPrev: $("btnFilmPrev"),
    btnFilmNext: $("btnFilmNext"),
    filmStripTrack: $("filmStripTrack"),
    filmShardBanner: $("filmShardBanner"),
    filmShardThumb: $("filmShardThumb"),
    filmShardTitle: $("filmShardTitle"),
    btnFilmCollect: $("btnFilmCollect"),

    // 终幕拼图录音画弹窗
    cardModal: $("cardModal"),
    cardSpread: document.querySelector(".birthday-card-spread"),
    btnCloseCard: $("btnCloseCard"),
    assembledFrame: $("assembledFrame"),
    assembledPainting: $("assembledPainting"),
    puzzleAssemblyGrid: $("puzzleAssemblyGrid"),
    btnOpenStarryWindow: $("btnOpenStarryWindow"),
    btnReplayAssembly: $("btnReplayAssembly"),
    cakeCandleBtn: $("cakeCandleBtn"),
    cakeHint: $("cakeHint"),

    // 终幕窗边星空 5 帧动画弹窗
    starryModal: $("starryModal"),
    starryCanvas: $("starryCanvas"),
    starryShotTag: $("starryShotTag"),
    starryCaption: $("starryCaption"),
    starryShotDots: Array.from(document.querySelectorAll(".shot-dot")),
    btnBackToCard: $("btnBackToCard"),

    cardHeadline: $("cardHeadline"),
    cardSubhead: $("cardSubhead"),
    cardLetter: $("cardLetter"),

    // 语音条
    voiceStrip: $("voiceStrip"),
    btnVoicePlay: $("btnVoicePlay"),
    voicePlayGlyph: $("voicePlayGlyph"),
    voiceLabel: $("voiceLabel"),
    voiceTime: $("voiceTime"),
    voiceBars: $("voiceBars"),
    voiceAudio: $("voiceAudio"),

    ambientCanvas: $("ambientCanvas")
  };

  /* ----------------------------- 工具函数与 3×3 真实咬合拼图生成器 ----------------------------- */
  const JIGSAW_W = 600;
  const JIGSAW_H = 400;
  const JIGSAW_COLS = 3;
  const JIGSAW_ROWS = 3;

  function buildJigsawEdgeSegment(x1, y1, x2, y2, dir) {
    if (!dir) return `L ${x2.toFixed(2)} ${y2.toFixed(2)}`;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const pt = (u, v) =>
      `${(mx + tx * u + nx * v * dir).toFixed(2)} ${(my + ty * u + ny * v * dir).toFixed(2)}`;
    return [
      `C ${pt(-32, -1.5)}, ${pt(-8.5, 1.5)}, ${pt(-12, 8)}`,
      `C ${pt(-20, 22)}, ${pt(-10.5, 27)}, ${pt(0, 27)}`,
      `C ${pt(10.5, 27)}, ${pt(20, 22)}, ${pt(12, 8)}`,
      `C ${pt(8.5, 1.5)}, ${pt(32, -1.5)}, ${x2.toFixed(2)} ${y2.toFixed(2)}`
    ].join(" ");
  }

  const JIGSAW_DATA = (() => {
    const cw = JIGSAW_W / JIGSAW_COLS;
    const ch = JIGSAW_H / JIGSAW_ROWS;
    // 12 条内部咬合凹凸方向：每块角片/边片/中心片都具备经典的拼图咬合轮廓
    const hTabs = [
      [-1, 1, -1],
      [1, -1, 1]
    ];
    const vTabs = [
      [1, -1],
      [-1, 1],
      [1, -1]
    ];

    const pieces = [];
    for (let r = 0; r < JIGSAW_ROWS; r++) {
      for (let c = 0; c < JIGSAW_COLS; c++) {
        const x0 = c * cw;
        const x1 = (c + 1) * cw;
        const y0 = r * ch;
        const y1 = (r + 1) * ch;

        const topDir = r > 0 ? hTabs[r - 1][c] : 0;
        const rightDir = c < JIGSAW_COLS - 1 ? -vTabs[r][c] : 0;
        const bottomDir = r < JIGSAW_ROWS - 1 ? -hTabs[r][c] : 0;
        const leftDir = c > 0 ? vTabs[r][c - 1] : 0;

        const d = [
          `M ${x0.toFixed(2)} ${y0.toFixed(2)}`,
          buildJigsawEdgeSegment(x0, y0, x1, y0, topDir),
          buildJigsawEdgeSegment(x1, y0, x1, y1, rightDir),
          buildJigsawEdgeSegment(x1, y1, x0, y1, bottomDir),
          buildJigsawEdgeSegment(x0, y1, x0, y0, leftDir),
          "Z"
        ].join(" ");

        pieces.push({
          index: r * JIGSAW_COLS + c,
          row: r,
          col: c,
          d,
          cx: x0 + cw * 0.5,
          cy: y0 + ch * 0.5,
          x0,
          y0,
          cw,
          ch
        });
      }
    }

    const seamPaths = [];
    for (let r = 0; r < JIGSAW_ROWS - 1; r++) {
      const y = (r + 1) * ch;
      for (let c = 0; c < JIGSAW_COLS; c++) {
        const x0 = c * cw;
        const x1 = (c + 1) * cw;
        seamPaths.push(`M ${x0.toFixed(2)} ${y.toFixed(2)} ${buildJigsawEdgeSegment(x0, y, x1, y, hTabs[r][c])}`);
      }
    }
    for (let r = 0; r < JIGSAW_ROWS; r++) {
      const y0 = r * ch;
      const y1 = (r + 1) * ch;
      for (let c = 0; c < JIGSAW_COLS - 1; c++) {
        const x = (c + 1) * cw;
        seamPaths.push(`M ${x.toFixed(2)} ${y0.toFixed(2)} ${buildJigsawEdgeSegment(x, y0, x, y1, -vTabs[r][c])}`);
      }
    }

    return { pieces, seamPaths };
  })();

  function renderSingleShardPreview(containerEl, shardIndex, prefix) {
    if (!containerEl) return;
    const piece = JIGSAW_DATA.pieces[shardIndex];
    if (!piece) return;
    const pad = 34;
    const vx = Math.max(-pad, piece.x0 - pad);
    const vy = Math.max(-pad, piece.y0 - pad);
    const vw = piece.cw + pad * 2;
    const vh = piece.ch + pad * 2;
    const clipId = `${prefix}-thumb-${shardIndex}`;
    containerEl.style.backgroundImage = "";
    containerEl.style.backgroundPosition = "";
    containerEl.innerHTML = `
      <svg class="shard-thumb-svg" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" aria-hidden="true">
        <defs>
          <clipPath id="${clipId}">
            <path d="${piece.d}" />
          </clipPath>
        </defs>
        <g clip-path="url(#${clipId})">
          <image href="${CFG.finalPainting.imageSrc}" x="0" y="0" width="${JIGSAW_W}" height="${JIGSAW_H}" preserveAspectRatio="xMidYMid slice" />
        </g>
        <path d="${piece.d}" fill="none" stroke="rgba(255, 232, 178, 0.88)" stroke-width="5" />
        <path d="${piece.d}" fill="none" stroke="rgba(54, 28, 12, 0.55)" stroke-width="2" />
      </svg>
    `;
  }

  function setWhisper(whoKey, speakerName, text, options = {}) {
    clearTimeout(state.whisperHideTimer);
    el.whisper.setAttribute("data-who", whoKey);
    el.whisperSpeaker.textContent = speakerName;
    el.whisperSpeaker.setAttribute("data-who", whoKey);
    el.whisperText.textContent = text;
    el.whisper.classList.remove("is-hidden", "is-popping");
    void el.whisper.offsetWidth;
    el.whisper.classList.add("is-popping");

    // 除开场递纸条引导外，对话框显示 2 秒后自动轻柔消失
    const persist = options.persist === true || state.phase === "opening";
    if (!persist) {
      const durationMs = typeof options.durationMs === "number" ? options.durationMs : 2000;
      state.whisperHideTimer = window.setTimeout(() => {
        el.whisper.classList.add("is-hidden");
      }, durationMs);
    }
  }

  function setPhase(phase) {
    state.phase = phase;
    document.body.setAttribute("data-phase", phase);
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  let syncAmbientCanvas = () => {};

  function openModal(modalEl) {
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    syncAmbientCanvas();
  }

  function closeModal(modalEl) {
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    syncAmbientCanvas();
  }

  function anyModalOpen() {
    return (
      el.noteModal.classList.contains("is-open") ||
      el.memoryModal.classList.contains("is-open") ||
      el.puzzleDrawerModal.classList.contains("is-open") ||
      (el.filmModal && el.filmModal.classList.contains("is-open")) ||
      el.cardModal.classList.contains("is-open") ||
      el.starryModal.classList.contains("is-open")
    );
  }

  /* ----------------------------- 舒适完整景别 + 丝滑左右平摇 ----------------------------- */
  // camPan: -1 (看左翼厨房与老柜) <-> 0 (完整舒适全景，与最开始景别一致) <-> +1 (看右翼日落画与招财)
  let camPan = 0;

  function isNativeMobilePan() {
    return window.innerWidth <= 860;
  }

  function getMaxScroll() {
    return Math.max(0, el.viewport.scrollWidth - el.viewport.clientWidth);
  }

  function applyDesktopCamera() {
    camPan = Math.max(-1, Math.min(1, camPan));
    // 正中保持 1.0 原始完整景别；向左右滑看角落时轻柔推入 1.16x 并平摇，绝不露黑边！
    const edgeFocus = Math.abs(camPan);
    const scale = 1 + edgeFocus * 0.16;
    const tx = -camPan * 6.8;
    el.sceneCanvas.style.setProperty("--cam-scale", scale.toFixed(3));
    el.sceneCanvas.style.setProperty("--cam-tx", `${tx.toFixed(2)}%`);
    updatePanChrome();
  }

  function panToRatio(ratio, smooth) {
    if (isNativeMobilePan()) {
      const maxS = getMaxScroll();
      const target = Math.max(0, Math.min(maxS, maxS * ratio));
      el.viewport.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
      return;
    }
    camPan = (ratio - 0.5) * 2;
    applyDesktopCamera();
  }

  function updatePanChrome() {
    if (isNativeMobilePan()) {
      const maxS = getMaxScroll();
      const cur = el.viewport.scrollLeft;
      el.panLeftBtn.classList.toggle("is-hidden", maxS <= 8 || cur <= 10);
      el.panRightBtn.classList.toggle("is-hidden", maxS <= 8 || cur >= maxS - 10);
      if (el.panThumb) {
        const ratio = maxS > 0 ? cur / maxS : 0.5;
        el.panThumb.style.width = "36%";
        el.panThumb.style.transform = `translateX(${(ratio * 177).toFixed(1)}%)`;
      }
      return;
    }

    el.panLeftBtn.classList.toggle("is-hidden", camPan <= -0.96);
    el.panRightBtn.classList.toggle("is-hidden", camPan >= 0.96);
    if (el.panThumb) {
      const ratio = (camPan + 1) / 2; // 0..1
      el.panThumb.style.width = "38%";
      el.panThumb.style.transform = `translateX(${(ratio * 163).toFixed(1)}%)`;
    }
  }

  let suppressClickAfterDrag = false;

  function initPanoramaPan() {
    requestAnimationFrame(() => {
      panToRatio(0.5, false);
      updatePanChrome();
    });

    window.addEventListener("resize", () => {
      if (!isNativeMobilePan()) applyDesktopCamera();
      else updatePanChrome();
    });

    el.viewport.addEventListener("scroll", () => {
      if (isNativeMobilePan()) updatePanChrome();
    }, { passive: true });

    // 左右按钮平滑平摇视野
    el.panLeftBtn.addEventListener("click", () => {
      state.hasInteractedPan = true;
      if (isNativeMobilePan()) {
        el.viewport.scrollBy({ left: -280, behavior: "smooth" });
      } else {
        camPan = Math.max(-1, camPan - 0.55);
        applyDesktopCamera();
      }
    });

    el.panRightBtn.addEventListener("click", () => {
      state.hasInteractedPan = true;
      if (isNativeMobilePan()) {
        el.viewport.scrollBy({ left: 280, behavior: "smooth" });
      } else {
        camPan = Math.min(1, camPan + 0.55);
        applyDesktopCamera();
      }
    });

    // 鼠标滚轮支持平滑左右滑动
    window.addEventListener("wheel", (e) => {
      if (anyModalOpen() || state.phase === "opening") return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) > 0) {
        e.preventDefault();
        state.hasInteractedPan = true;
        if (isNativeMobilePan()) {
          el.viewport.scrollLeft += delta * 1.1;
        } else {
          camPan = Math.max(-1, Math.min(1, camPan + delta * 0.0022));
          applyDesktopCamera();
        }
      }
    }, { passive: false });

    // 鼠标拖拽平滑平摇（带点击防误触阈值）
    let isDown = false;
    let startX = 0;
    let startPan = 0;
    let movedDist = 0;

    el.viewport.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" && isNativeMobilePan()) return;
      if (e.button !== 0 || state.phase === "opening") return;
      isDown = true;
      movedDist = 0;
      startX = e.clientX;
      startPan = camPan;
      el.viewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      movedDist = Math.max(movedDist, Math.abs(dx));
      if (movedDist > 6) {
        camPan = Math.max(-1, Math.min(1, startPan - dx / 360));
        applyDesktopCamera();
        state.hasInteractedPan = true;
      }
    });

    window.addEventListener("pointerup", () => {
      if (!isDown) return;
      isDown = false;
      el.viewport.classList.remove("is-dragging");
      if (movedDist > 8) {
        suppressClickAfterDrag = true;
        setTimeout(() => {
          suppressClickAfterDrag = false;
        }, 60);
      }
    });

    // 键盘左右方向键也能平摇逛房间
    window.addEventListener("keydown", (e) => {
      if (anyModalOpen() || state.phase === "opening") return;
      if (e.key === "ArrowLeft") {
        camPan = Math.max(-1, camPan - 0.5);
        applyDesktopCamera();
      } else if (e.key === "ArrowRight") {
        camPan = Math.min(1, camPan + 0.5);
        applyDesktopCamera();
      }
    });
  }

  /* ----------------------------- 初始化静态文案 ----------------------------- */
  function formatTpl(tpl, vars) {
    return String(tpl || "").replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? vars[key] : ""));
  }

  function hydrateStaticContent() {
    const ui = CFG.uiTexts || {};
    const cardCfg = CFG.birthdayCard || {};

    document.title = CFG.pageTitle;
    setWhisper("black", CFG.cats.black.name, CFG.openingNote.peekHint);

    // 纸条内容
    const noteBadge = el.noteModal.querySelector(".note-badge");
    if (noteBadge && CFG.openingNote.badge) noteBadge.textContent = CFG.openingNote.badge;
    el.noteTitle.textContent = CFG.openingNote.salutation;
    el.noteBody.innerHTML = CFG.openingNote.lines.map((line) => `<p>${line}</p>`).join("");
    el.noteSignoff.textContent = CFG.openingNote.signOff;
    el.btnAcceptNote.textContent = CFG.openingNote.confirmBtn;

    // 桌上信封与画框抽屉按钮文案
    const envelopeTitle = el.tableCardBtn.querySelector(".envelope-title");
    if (envelopeTitle && cardCfg.envelopeTitle) envelopeTitle.textContent = cardCfg.envelopeTitle;
    if (el.btnDrawerAssemble && ui.drawerAssembleBtn) el.btnDrawerAssemble.textContent = ui.drawerAssembleBtn;

    // 生日卡文案与按钮
    const cardKicker = el.cardModal.querySelector(".card-kicker");
    if (cardKicker && cardCfg.kicker) cardKicker.textContent = cardCfg.kicker;
    el.cardHeadline.textContent = cardCfg.headline;
    el.cardSubhead.textContent = cardCfg.subHeadline;
    el.cardLetter.innerHTML = cardCfg.paragraphs.map((p) => `<p>${p}</p>`).join("");
    if (el.btnOpenStarryWindow && cardCfg.starryBtnText) el.btnOpenStarryWindow.textContent = cardCfg.starryBtnText;
    if (el.btnReplayAssembly && cardCfg.replayAssemblyBtn) el.btnReplayAssembly.textContent = cardCfg.replayAssemblyBtn;
    el.cakeHint.textContent = cardCfg.candlePrompt || "吹个小蜡烛许愿";

    // 片尾星空底部按钮文案
    if (el.btnBackToCard && CFG.starryFinale && CFG.starryFinale.backToCardBtn) {
      el.btnBackToCard.textContent = CFG.starryFinale.backToCardBtn;
    }

    // 语音条与声波条
    el.voiceLabel.textContent = cardCfg.voiceMessage.label;

    const heights = [9, 16, 12, 20, 14, 18, 22, 13, 19, 15, 21, 11, 17, 20, 13, 16, 19, 12, 15, 10];
    el.voiceBars.innerHTML = heights
      .map(
        (h, i) =>
          `<span class="voice-bar" style="--bar-h:${h}px; animation-delay:${(i * 0.055).toFixed(2)}s"></span>`
      )
      .join("");

    if (state.voiceSrc) {
      el.voiceAudio.src = state.voiceSrc;
      state.hasRealVoice = true;
    } else {
      state.hasRealVoice = false;
    }

    updateProgressUI();
  }

  /* ----------------------------- 开场纸条逻辑 ----------------------------- */
  function openOpeningNote() {
    sound.startBgm();
    sound.playMeow("black");
    sound.playPaperRustle();
    openModal(el.noteModal);
  }

  let greyJumpStartTimer = null;

  function seatGreyCat() {
    el.greyCatBtn.classList.remove("is-jumping-up");
    el.greyCatBtn.classList.add("is-seated");
    el.greyCatBtn.disabled = false;
    document.body.classList.add("grey-cat-landed");
    sound.playMeow("grey");
  }

  function playGreyCatJumpOnTable() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isNativeMobilePan()) panToRatio(0.9, !reducedMotion);
    if (reducedMotion) {
      seatGreyCat();
      return;
    }

    greyJumpStartTimer = window.setTimeout(() => {
      greyJumpStartTimer = null;
      el.greyCatBtn.classList.add("is-jumping-up");
    }, 280);
  }

  function acceptOpeningNote() {
    sound.playPaperRustle();
    closeModal(el.noteModal);
    if (state.phase === "opening") {
      setPhase("exploring");
      updatePanChrome();
      setWhisper("black", CFG.cats.black.name, CFG.cats.black.idleLines[0]);
      el.blackCatBtn.classList.add("is-happy");
      setTimeout(() => el.blackCatBtn.classList.remove("is-happy"), 480);
      playGreyCatJumpOnTable();
    }
  }

  /* ----------------------------- 点击房间 / 餐桌记忆点 ----------------------------- */
  function openMemorySpot(itemId, triggerEl) {
    const item = CFG.tableItems.find((it) => it.id === itemId);
    if (!item) return;

    sound.startBgm();
    sound.playPropPop(item.id);

    const isNew = !state.visitedIds.has(item.id);
    state.currentItem = item;
    state.currentSpotIsNew = isNew;
    state.returnToCardAfterMemory = false;
    state.showingBonusPhoto = false;

    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      state.lastOriginPoint = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    } else {
      state.lastOriginPoint = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    }

    const isConcert = item.ambientMode === "concert";
    el.memoryCard.classList.toggle("is-concert", isConcert);
    document.body.classList.toggle("concert-mode", isConcert);

    el.memoryTag.innerHTML = `<span class="live-dot"></span>${item.tag}`;
    el.memoryLocation.textContent = item.subtitle;
    el.memoryCaption.textContent = item.caption;
    el.memoryStory.textContent = item.storyNote;

    // 附属照片切换按钮（东安湖合影 / 罗小黑大头贴）
    if (item.bonusPhotoSrc) {
      el.memoryBonusImg.src = item.bonusPhotoSrc;
      el.memoryBonusImg.hidden = true;
      el.btnBonusToggle.hidden = false;
      el.btnBonusToggle.textContent = item.bonusToggleLabel || "📷 看看合影";
    } else {
      el.memoryBonusImg.hidden = true;
      el.btnBonusToggle.hidden = true;
    }

    // 记忆碎片掉落预告条
    el.shardDropBanner.hidden = false;
    renderSingleShardPreview(el.shardDropThumb, item.shardIndex, "mem");

    const ui = CFG.uiTexts || {};
    const total = CFG.tableItems.length;
    const nextCount = isNew ? state.visitedIds.size + 1 : state.visitedIds.size;
    if (isNew) {
      el.shardDropTitle.textContent = formatTpl(
        ui.shardDropNewTitle || "掉落了记忆碎片 #{num}（收下后 {next}/{total}）",
        { num: item.shardIndex + 1, next: nextCount, total }
      );
      el.btnPutBack.textContent = formatTpl(
        ui.collectShardBtn || "✨ 收下这块记忆碎片 ({next}/{total})",
        { next: nextCount, total }
      );
      el.btnPutBack.classList.remove("warm-btn-soft");
    } else {
      el.shardDropTitle.textContent = formatTpl(
        ui.shardDropCollectedTitle || "记忆碎片 #{num} 已收入画框",
        { num: item.shardIndex + 1, next: nextCount, total }
      );
      el.btnPutBack.textContent = ui.putBackBtn || "轻轻放回原处";
      el.btnPutBack.classList.add("warm-btn-soft");
    }

    // 加载并播放实况视频
    el.memoryVideo.hidden = false;
    el.memoryVideo.poster = item.posterSrc || "";
    el.memoryVideo.src = item.videoSrc;
    el.memoryVideo.muted = !!item.defaultMuted;
    el.memoryVideo.currentTime = 0;
    el.memoryVideo.style.transform = item.videoRotate ? `rotate(${item.videoRotate}deg)` : "";

    if (isConcert) {
      sound.fadeOutForConcert();
    } else {
      sound.duckBgm(true);
    }

    openModal(el.memoryModal);
    attemptVideoPlay();
  }

  function openGreyCatCameo() {
    const cameo = CFG.cats.grey.cameoVideo;
    sound.startBgm();
    sound.playMeow("grey");

    state.currentItem = { id: "grey-cameo", ambientMode: "warm" };
    state.currentSpotIsNew = false;
    state.showingBonusPhoto = false;

    el.memoryCard.classList.remove("is-concert");
    document.body.classList.remove("concert-mode");

    el.memoryTag.innerHTML = `<span class="live-dot"></span>${cameo.tag || "值班彩蛋"}`;
    el.memoryLocation.textContent = cameo.subtitle;
    el.memoryCaption.textContent = cameo.caption;
    el.memoryStory.textContent = cameo.storyNote || "";
    el.memoryBonusImg.hidden = true;
    el.btnBonusToggle.hidden = true;
    el.shardDropBanner.hidden = true;
    el.btnPutBack.textContent = cameo.closeBtn || "回到画框前";
    el.btnPutBack.classList.add("warm-btn-soft");

    el.memoryVideo.hidden = false;
    el.memoryVideo.poster = cameo.posterSrc;
    el.memoryVideo.src = cameo.videoSrc;
    el.memoryVideo.muted = false;
    el.memoryVideo.currentTime = 0;
    el.memoryVideo.style.transform = "";

    sound.duckBgm(true);
    openModal(el.memoryModal);
    attemptVideoPlay();
  }

  function attemptVideoPlay() {
    el.btnVideoPlayPause.textContent = "⏸";
    updateVideoSoundButton();
    const source = el.memoryVideo.getAttribute("src");
    const isCurrentVideo = () => el.memoryModal.classList.contains("is-open")
      && el.memoryVideo.getAttribute("src") === source;

    el.memoryVideo.play().catch(() => {
      if (!isCurrentVideo()) return;
      el.memoryVideo.muted = true;
      updateVideoSoundButton();
      el.memoryVideo.play().catch(() => {
        if (isCurrentVideo()) el.btnVideoPlayPause.textContent = "▶";
      });
    });
  }

  function updateVideoSoundButton() {
    const ui = CFG.uiTexts || {};
    el.btnVideoSound.textContent = el.memoryVideo.muted
      ? ui.videoSoundOff || "🔇 点开原声"
      : ui.videoSoundOn || "🔊 原声";
  }

  function releaseMemoryVideo() {
    const video = el.memoryVideo;
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    video.removeAttribute("poster");
    el.memoryBonusImg.removeAttribute("src");
  }

  function closeMemoryModal() {
    const item = state.currentItem;
    const isNewShard = state.currentSpotIsNew && item && typeof item.shardIndex === "number";
    const wasConcert = item && item.ambientMode === "concert";
    const shouldReopenCard = state.returnToCardAfterMemory;

    closeModal(el.memoryModal);
    releaseMemoryVideo();

    if (wasConcert) {
      document.body.classList.remove("concert-mode");
      sound.restoreAfterConcert();
    } else {
      sound.duckBgm(false);
    }

    state.currentItem = null;
    state.currentSpotIsNew = false;
    state.returnToCardAfterMemory = false;

    if (shouldReopenCard) {
      openBirthdayCard(false);
      return;
    }

    const remarkText =
      item && item.blackCatRemark
        ? item.blackCatRemark.replace(/^罗小黑[^：]+：/, "")
        : "";

    if (isNewShard) {
      state.visitedIds.add(item.id);
      const count = state.visitedIds.size;
      const total = CFG.tableItems.length;

      // 物理掉落并飞入右上角记忆碎片画框！
      launchFlyingShard(item.shardIndex, state.lastOriginPoint);
      sound.playShardCollect(count);

      setTimeout(() => {
        updateProgressUI();
        el.shardTrayBtn.classList.remove("is-bumping");
        void el.shardTrayBtn.offsetWidth;
        el.shardTrayBtn.classList.add("is-bumping");
      }, 680);

      // 关掉实况弹窗回到桌面后，再弹出罗小黑针对这件物品的吐槽/悄悄话（绝不再被弹窗挡住或瞬间覆盖！）
      if (remarkText) {
        setTimeout(() => {
          setWhisper("black", CFG.cats.black.name, `${remarkText}（碎片 ${count}/${total}）`);
        }, 260);
      }

      if (count >= total && !state.cardRevealed) {
        setTimeout(() => {
          panToRatio(0.64, true);
        }, 1650);
        setTimeout(() => {
          revealBirthdayCardByGreyCat();
        }, 2350);
      }
    } else if (remarkText) {
      // 再次重温同一件物品并关掉后，也在桌面旁补出罗小黑对它的评语
      setTimeout(() => {
        setWhisper("black", CFG.cats.black.name, remarkText);
      }, 220);
    }
  }

  /* 掉落一块真实裁剪的记忆碎片并沿弧线飞进右上角收纳按钮 */
  function launchFlyingShard(shardIndex, originPt) {
    const startX = (originPt && originPt.x) || window.innerWidth * 0.5;
    const startY = (originPt && originPt.y) || window.innerHeight * 0.52;
    const trayRect = el.shardTrayBtn.getBoundingClientRect();
    const endX = trayRect.left + trayRect.width * 0.5;
    const endY = trayRect.top + trayRect.height * 0.5;

    const shard = document.createElement("div");
    shard.className = "flying-shard";
    shard.style.left = `${startX - 46}px`;
    shard.style.top = `${startY - 31}px`;
    renderSingleShardPreview(shard, shardIndex, `fly-${Date.now()}`);
    shard.style.transform = "scale(1.18) rotate(-10deg)";
    el.flyingShardLayer.appendChild(shard);

    spawnSparkleBurst(startX, startY, 16);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const dx = endX - startX;
        const dy = endY - startY;
        shard.style.transform = `translate(${dx}px, ${dy}px) scale(0.24) rotate(14deg)`;
        shard.style.opacity = "0.18";
      });
    });

    setTimeout(() => {
      spawnSparkleBurst(endX, endY, 14);
      shard.remove();
    }, 900);
  }

  function updateProgressUI() {
    const total = CFG.tableItems.length;
    const count = state.visitedIds.size;
    if (total > 1 && count >= total - 1) starryCinema?.preload();

    el.memorySpots.forEach((btn) => {
      const id = btn.getAttribute("data-item-id");
      btn.classList.toggle("is-visited", state.visitedIds.has(id));
    });
    if (el.propPolaroid) {
      el.propPolaroid.classList.toggle("is-visited", state.visitedIds.has("polaroid"));
    }

    el.miniGridDots.forEach((dot) => {
      const idx = Number(dot.getAttribute("data-shard-dot"));
      const item = CFG.tableItems.find((it) => it.shardIndex === idx);
      dot.classList.toggle("is-lit", !!(item && state.visitedIds.has(item.id)));
    });

    if (el.shardCount) {
      el.shardCount.textContent = `${count}/${total}`;
    }
    el.shardTrayBtn.classList.toggle("is-complete", count >= total);
  }

  /* ----------------------------- 碎片进度抽屉 ----------------------------- */
  function openPuzzleDrawer() {
    sound.startBgm();
    sound.playPaperRustle();
    renderPuzzleDrawer();
    openModal(el.puzzleDrawerModal);
  }

  function renderPuzzleDrawer() {
    const ui = CFG.uiTexts || {};
    const total = CFG.tableItems.length;
    const count = state.visitedIds.size;
    el.drawerTitle.textContent =
      count >= total
        ? formatTpl(ui.drawerCompleteTitle || "{total} / {total} 块记忆碎片已全部集齐！", { count, total })
        : formatTpl(ui.drawerProgressTitle || "已收集 {count} / {total} 块记忆碎片", { count, total });

    // 3×3 真实咬合 SVG 拼图画框预览（无缝拼合、零错位）
    const ordered = [...CFG.tableItems].sort((a, b) => a.shardIndex - b.shardIndex);
    const collectedByIndex = new Map(ordered.map((it) => [it.shardIndex, state.visitedIds.has(it.id)]));

    const clipDefs = JIGSAW_DATA.pieces
      .map((p) => `<clipPath id="drawer-clip-${p.index}"><path d="${p.d}" /></clipPath>`)
      .join("");

    const emptySlots = JIGSAW_DATA.pieces
      .filter((p) => !collectedByIndex.get(p.index))
      .map(
        (p) => `
          <g class="drawer-slot-empty">
            <path class="jigsaw-slot-bg" d="${p.d}" />
            <text class="jigsaw-slot-num" x="${p.cx.toFixed(1)}" y="${p.cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central">碎片 ${p.index + 1}</text>
          </g>
        `
      )
      .join("");

    const collectedPieces = JIGSAW_DATA.pieces
      .filter((p) => collectedByIndex.get(p.index))
      .map(
        (p) => `
          <g class="drawer-piece-collected">
            <g clip-path="url(#drawer-clip-${p.index})">
              <image href="${CFG.finalPainting.imageSrc}" x="0" y="0" width="${JIGSAW_W}" height="${JIGSAW_H}" preserveAspectRatio="xMidYMid slice" />
              <path class="jigsaw-bevel-light" d="${p.d}" transform="translate(0.9, 0.9)" />
            </g>
            <path class="jigsaw-cut-line" d="${p.d}" />
          </g>
        `
      )
      .join("");

    el.drawerGrid.innerHTML = `
      <svg class="jigsaw-svg drawer-jigsaw-svg" viewBox="0 0 ${JIGSAW_W} ${JIGSAW_H}" role="img" aria-label="3×3 记忆拼图进度">
        <defs>${clipDefs}</defs>
        <rect x="0" y="0" width="${JIGSAW_W}" height="${JIGSAW_H}" fill="#2b1b13" />
        ${emptySlots}
        ${collectedPieces}
      </svg>
    `;

    el.btnDrawerAssemble.hidden = count < total && !state.cardRevealed;
    el.btnDrawerKeepLooking.textContent =
      count >= total
        ? ui.drawerBackToRoomBtn || "先回房间再逛逛"
        : ui.drawerKeepLookingBtn || "继续逛房间找碎片";
  }

  /* ----------------------------- 拍立得胶片相册 ----------------------------- */
  let filmActiveIndex = 0;
  let filmStripBuilt = false;
  let filmRenderSeq = 0;
  let filmFlipTimer = null;
  let filmIdleWarmStarted = false;
  const filmImageCache = new Map();

  function preloadFilmPhoto(photo) {
    if (!photo || !photo.src) return null;
    let img = filmImageCache.get(photo.src);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.src = photo.src;
      filmImageCache.set(photo.src, img);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    }
    return img;
  }

  function warmFilmNeighbors(centerIdx) {
    const photos = CFG.filmGallery && CFG.filmGallery.photos;
    if (!photos || !photos.length) return;
    const total = photos.length;
    // 优先预加载往后 3 张与往前 2 张，确保连续点击“下一张/上一张”零等待
    const offsets = [1, 2, -1, 3, -2];
    offsets.forEach((off) => {
      const target = photos[((centerIdx + off) % total + total) % total];
      preloadFilmPhoto(target);
    });
  }

  function warmAllFilmPhotosInBackground() {
    if (filmIdleWarmStarted) return;
    const photos = CFG.filmGallery && CFG.filmGallery.photos;
    if (!photos || !photos.length) return;
    filmIdleWarmStarted = true;
    let cursor = 0;
    const step = () => {
      if (cursor >= photos.length) return;
      preloadFilmPhoto(photos[cursor++]);
      if (cursor < photos.length) {
        if (typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(step, { timeout: 600 });
        } else {
          window.setTimeout(step, 140);
        }
      }
    };
    window.setTimeout(step, 260);
  }

  function renderFilmGallery(idx) {
    const gallery = CFG.filmGallery;
    if (!gallery || !gallery.photos || !gallery.photos.length) return;
    const total = gallery.photos.length;
    filmActiveIndex = ((idx % total) + total) % total;
    const current = gallery.photos[filmActiveIndex];
    const seq = ++filmRenderSeq;

    if (!filmStripBuilt && el.filmStripTrack) {
      el.filmStripTrack.innerHTML = gallery.photos
        .map(
          (photo, i) => `
            <button type="button" class="film-thumb-btn" data-film-idx="${i}" aria-label="查看胶片 ${photo.code}">
              <img src="${photo.thumb || photo.src}" alt="${photo.caption}" decoding="async" />
              <span class="film-thumb-code">${photo.code}</span>
            </button>
          `
        )
        .join("");
      el.filmStripTrack.querySelectorAll(".film-thumb-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          sound.playPaperRustle();
          renderFilmGallery(Number(btn.getAttribute("data-film-idx")));
        });
      });
      filmStripBuilt = true;
    }

    if (el.filmGalleryTitle) el.filmGalleryTitle.textContent = gallery.title;
    if (el.filmCounter) el.filmCounter.textContent = `${filmActiveIndex + 1} / ${total}`;
    if (el.filmActiveCode) el.filmActiveCode.textContent = `KODAK · ${current.code}`;

    if (el.filmActiveImg) {
      el.filmActiveImg.decoding = "async";
      el.filmActiveImg.alt = current.caption;
      const cached = preloadFilmPhoto(current);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        el.filmActiveImg.src = current.src;
      } else {
        // 弱网首次切图时先秒出已加载好的缩略图，大图解码完成后无缝替换，杜绝卡顿假死感
        if (current.thumb) el.filmActiveImg.src = current.thumb;
        const applyFull = () => {
          if (seq !== filmRenderSeq || !el.filmActiveImg) return;
          el.filmActiveImg.src = current.src;
        };
        if (cached && typeof cached.decode === "function") {
          cached.decode().then(applyFull).catch(applyFull);
        } else if (cached) {
          cached.addEventListener("load", applyFull, { once: true });
        } else {
          el.filmActiveImg.src = current.src;
        }
      }
    }

    warmFilmNeighbors(filmActiveIndex);

    if (el.polaroidSheet) {
      clearTimeout(filmFlipTimer);
      el.polaroidSheet.classList.add("is-flipping");
      filmFlipTimer = window.setTimeout(() => el.polaroidSheet.classList.remove("is-flipping"), 140);
    }

    if (el.filmStripTrack) {
      el.filmStripTrack.querySelectorAll(".film-thumb-btn").forEach((btn, i) => {
        const active = i === filmActiveIndex;
        btn.classList.toggle("is-active", active);
        if (active) btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }
  }

  function openFilmGallery() {
    if (!el.filmModal) return;
    sound.startBgm();
    sound.playPropPop("yogurt");
    const polaroidItem = CFG.tableItems.find((it) => it.id === "polaroid");
    const total = CFG.tableItems.length;
    const isNew = polaroidItem && !state.visitedIds.has("polaroid");

    if (el.propPolaroid) {
      const rect = el.propPolaroid.getBoundingClientRect();
      state.lastOriginPoint = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    if (polaroidItem && el.filmShardThumb && el.filmShardTitle && el.btnFilmCollect) {
      const ui = CFG.uiTexts || {};
      renderSingleShardPreview(el.filmShardThumb, polaroidItem.shardIndex, "film");
      const nextCount = isNew ? state.visitedIds.size + 1 : state.visitedIds.size;
      if (isNew) {
        el.filmShardTitle.textContent = formatTpl(
          ui.shardDropNewTitle || "掉落了记忆碎片 #{num}（收下后 {next}/{total}）",
          { num: polaroidItem.shardIndex + 1, next: nextCount, total }
        );
        el.btnFilmCollect.textContent = formatTpl(
          ui.collectShardBtn || "✨ 收下这块记忆碎片 ({next}/{total})",
          { next: nextCount, total }
        );
        el.btnFilmCollect.classList.remove("warm-btn-soft");
      } else {
        el.filmShardTitle.textContent = formatTpl(
          ui.shardDropCollectedTitle || "记忆碎片 #{num} 已收入画框",
          { num: polaroidItem.shardIndex + 1, next: nextCount, total }
        );
        el.btnFilmCollect.textContent = ui.filmCloseBtn || "收起胶片卷";
        el.btnFilmCollect.classList.add("warm-btn-soft");
      }
    }

    renderFilmGallery(filmActiveIndex);
    openModal(el.filmModal);
    warmAllFilmPhotosInBackground();
  }

  function closeFilmGallery() {
    if (!el.filmModal) return;
    const polaroidItem = CFG.tableItems.find((it) => it.id === "polaroid");
    const isNewShard = polaroidItem && !state.visitedIds.has("polaroid");
    closeModal(el.filmModal);

    if (isNewShard) {
      state.visitedIds.add("polaroid");
      const count = state.visitedIds.size;
      const total = CFG.tableItems.length;
      updateProgressUI();
      sound.playShardCollect(count);
      launchFlyingShard(polaroidItem.shardIndex, state.lastOriginPoint);

      if (count >= total) {
        window.setTimeout(() => revealBirthdayCardByGreyCat(), 920);
      } else {
        const remark = (polaroidItem.blackCatRemark || CFG.filmGallery.closeRemark || "")
          .replace(/^罗小黑[^：]*：/, "");
        window.setTimeout(() => {
          setWhisper("black", CFG.cats.black.name, `${remark}（碎片 ${count}/${total}）`);
        }, 260);
      }
    } else if (CFG.filmGallery && CFG.filmGallery.closeRemark) {
      window.setTimeout(() => {
        setWhisper("black", CFG.cats.black.name, CFG.filmGallery.closeRemark);
      }, 240);
    }
  }

  /* ----------------------------- 招财扒出最终画卡 ----------------------------- */
  function revealBirthdayCardByGreyCat() {
    if (state.cardRevealed) return;
    state.cardRevealed = true;
    setPhase("finale");

    sound.playMeow("grey");
    el.greyCatBtn.classList.add("is-pushing");

    setTimeout(() => {
      sound.playCardSlide();
      el.tableCardBtn.classList.add("is-revealed");
      const greyNameplate = el.greyCatBtn.querySelector(".cat-nameplate");
      if (greyNameplate) greyNameplate.textContent = "招财 · 扒出来啦";
      setWhisper("grey", CFG.cats.grey.name, CFG.cats.grey.pushCardLine);
      spawnSparkleBurst(window.innerWidth * 0.54, window.innerHeight * 0.78, 30);
    }, 280);

    setTimeout(() => {
      el.greyCatBtn.classList.remove("is-pushing");
    }, 950);
  }

  /* ----------------------------- 终幕：6 块记忆碎片拼合成“最后录音的画” ----------------------------- */
  function openBirthdayCard(runAssembly = true) {
    sound.startBgm();
    sound.playPaperRustle();
    openModal(el.cardModal);
    if (runAssembly) {
      playPaintingAssembly();
    }
  }

  function clearAssemblyTimers() {
    state.assemblyTimers.forEach((t) => clearTimeout(t));
    state.assemblyTimers = [];
  }

  function playPaintingAssembly() {
    clearAssemblyTimers();
    el.assembledPainting.classList.remove("is-fused", "is-flashing");
    if (el.cardSpread) el.cardSpread.classList.remove("is-painting-ready");

    // 9 块真实咬合拼图（3×3）从四周飞入卡扣落位，并保留立体的拼图咬合接缝质感
    const scatterOffsets = [
      { sx: "-62px", sy: "-48px", sr: "-12deg" },
      { sx: "0px", sy: "-56px", sr: "6deg" },
      { sx: "62px", sy: "-46px", sr: "12deg" },
      { sx: "-68px", sy: "0px", sr: "9deg" },
      { sx: "0px", sy: "18px", sr: "-6deg" },
      { sx: "68px", sy: "-4px", sr: "-9deg" },
      { sx: "-62px", sy: "48px", sr: "11deg" },
      { sx: "4px", sy: "58px", sr: "-7deg" },
      { sx: "62px", sy: "50px", sr: "-12deg" }
    ];

    const clipDefs = JIGSAW_DATA.pieces
      .map((p) => `<clipPath id="card-clip-${p.index}"><path d="${p.d}" /></clipPath>`)
      .join("");

    const pieceNodes = JIGSAW_DATA.pieces
      .map((p, idx) => {
        const off = scatterOffsets[idx];
        return `
          <g class="assembly-piece" data-idx="${idx}" style="transform-origin:${p.cx.toFixed(1)}px ${p.cy.toFixed(1)}px;--sx:${off.sx};--sy:${off.sy};--sr:${off.sr};">
            <g clip-path="url(#card-clip-${p.index})">
              <image href="${CFG.finalPainting.imageSrc}" x="0" y="0" width="${JIGSAW_W}" height="${JIGSAW_H}" preserveAspectRatio="xMidYMid slice" />
              <path class="jigsaw-piece-bevel" d="${p.d}" transform="translate(1.1, 1.1)" />
            </g>
            <path class="jigsaw-piece-edge" d="${p.d}" />
          </g>
        `;
      })
      .join("");

    const seamNodes = JIGSAW_DATA.seamPaths
      .map(
        (d) => `
          <path class="jigsaw-seam-highlight" d="${d}" transform="translate(1.1, 1.1)" />
          <path class="jigsaw-seam-groove" d="${d}" />
        `
      )
      .join("");

    el.puzzleAssemblyGrid.innerHTML = `
      <svg class="jigsaw-svg assembly-jigsaw-svg" viewBox="0 0 ${JIGSAW_W} ${JIGSAW_H}" role="img" aria-label="9 块记忆碎片拼成的拼图画">
        <defs>
          ${clipDefs}
          <filter id="jigsawDrop" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#140a05" flood-opacity="0.45" />
          </filter>
        </defs>
        <rect x="0" y="0" width="${JIGSAW_W}" height="${JIGSAW_H}" fill="#291c15" />
        ${pieceNodes}
        <g class="jigsaw-seam-overlay" aria-hidden="true">${seamNodes}</g>
      </svg>
    `;

    const shards = Array.from(el.puzzleAssemblyGrid.querySelectorAll(".assembly-piece"));

    shards.forEach((shardEl, idx) => {
      const t = window.setTimeout(() => {
        shardEl.classList.add("is-snapped");
        sound.playPuzzleSnap(idx);
      }, 220 + idx * 175);
      state.assemblyTimers.push(t);
    });

    // 9 块全部卡扣到位后，暖金色光波一闪，定格为带清晰咬合拼图纹路的装裱拼图画
    const fuseTime = 220 + shards.length * 175 + 260;
    const tFuse = window.setTimeout(() => {
      el.assembledPainting.classList.add("is-fused", "is-flashing");
      if (el.cardSpread) el.cardSpread.classList.add("is-painting-ready");
      sound.playPaintingComplete();
      spawnSparkleBurst(window.innerWidth * 0.34, window.innerHeight * 0.48, 32);
    }, fuseTime);
    state.assemblyTimers.push(tFuse);
  }

  function closeBirthdayCard() {
    clearAssemblyTimers();
    stopVoicePlayback();
    closeModal(el.cardModal);
  }

  /* ----------------------------- 语音播放 ----------------------------- */
  function setVoicePlayingUI(playing) {
    el.voiceStrip.classList.toggle("is-playing", playing);
    if (playing) el.voiceStrip.classList.add("is-played");
    el.assembledFrame.classList.toggle("is-speaking", playing);

    el.voicePlayGlyph.textContent = playing ? "⏸" : "▶";
    el.voiceLabel.textContent = playing
      ? CFG.birthdayCard.voiceMessage.playingLabel
      : CFG.birthdayCard.voiceMessage.label;
  }

  function toggleVoicePlayback() {
    sound.startBgm();
    if (state.isVoicePlaying) {
      stopVoicePlayback();
      return;
    }

    state.isVoicePlaying = true;
    setVoicePlayingUI(true);
    sound.duckBgm(true);

    if (state.hasRealVoice && el.voiceAudio.src) {
      const source = el.voiceAudio.src;
      el.voiceAudio.currentTime = 0;
      el.voiceAudio.play().catch(() => {
        if (state.isVoicePlaying && el.voiceAudio.src === source) playFallbackBirthdayVoice();
      });
    } else {
      playFallbackBirthdayVoice();
    }
  }

  function playFallbackBirthdayVoice() {
    sound.playBirthdayChime();
    let elapsed = 0;
    const total = 3.2;
    el.voiceTime.textContent = "0:00";

    clearInterval(state.fallbackTimer);
    state.fallbackTimer = window.setInterval(() => {
      elapsed += 0.1;
      el.voiceTime.textContent = formatTime(elapsed);
      if (elapsed >= total) {
        stopVoicePlayback();
      }
    }, 100);
  }

  function stopVoicePlayback() {
    state.isVoicePlaying = false;
    clearInterval(state.fallbackTimer);
    setVoicePlayingUI(false);

    if (!el.voiceAudio.paused) {
      el.voiceAudio.pause();
      el.voiceAudio.currentTime = 0;
    }
    sound.duckBgm(false);
  }

  el.voiceAudio.addEventListener("timeupdate", () => {
    if (state.isVoicePlaying) el.voiceTime.textContent = formatTime(el.voiceAudio.currentTime);
  });

  el.voiceAudio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(el.voiceAudio.duration)) el.voiceTime.textContent = formatTime(el.voiceAudio.duration);
  });

  el.voiceAudio.addEventListener("ended", () => stopVoicePlayback());

  el.voiceAudio.addEventListener("error", () => {
    state.hasRealVoice = false;
    if (state.isVoicePlaying) playFallbackBirthdayVoice();
  });

  /* ----------------------------- 终幕窗边星空 5 帧动画 ----------------------------- */
  const starryCinema =
    window.StarryWindowCinema && el.starryCanvas
      ? new window.StarryWindowCinema({
          canvas: el.starryCanvas,
          onShotChange: (idx, shot) => {
            if (el.starryShotTag) el.starryShotTag.textContent = shot.tag;
            if (el.starryCaption) el.starryCaption.textContent = shot.caption;
            el.starryShotDots.forEach((dot, i) => {
              dot.classList.toggle("is-active", i === idx);
            });
          },
          onMeteorClick: () => {
            sound.playShardCollect(5);
          }
        })
      : null;

  function openStarryWindow() {
    sound.startBgm();
    sound.playPaperRustle();
    closeModal(el.cardModal);
    openModal(el.starryModal);
    if (starryCinema) starryCinema.start(0);
  }

  function closeStarryWindow(returnToCard) {
    if (starryCinema) starryCinema.stop();
    closeModal(el.starryModal);
    if (returnToCard) {
      openBirthdayCard(false);
    } else {
      stopVoicePlayback();
    }
  }

  /* ----------------------------- 小蜡烛交互 ----------------------------- */
  function toggleCandle() {
    sound.startBgm();
    state.candleBlown = !state.candleBlown;
    el.cakeCandleBtn.classList.toggle("is-blown", state.candleBlown);

    if (state.candleBlown) {
      sound.playCandleBlow();
      el.cakeHint.textContent = CFG.birthdayCard.candleBlownText || "愿望收到啦";
      spawnSparkleBurst(window.innerWidth * 0.34, window.innerHeight * 0.68, 30);
    } else {
      el.cakeHint.textContent = CFG.birthdayCard.candlePrompt || "吹个小蜡烛许愿";
    }
  }

  /* ----------------------------- 重置整场体验 ----------------------------- */
  function resetExperience() {
    stopVoicePlayback();
    clearAssemblyTimers();
    closeModal(el.noteModal);
    closeModal(el.memoryModal);
    closeModal(el.puzzleDrawerModal);
    if (el.filmModal) closeModal(el.filmModal);
    closeModal(el.cardModal);
    if (starryCinema) starryCinema.stop();
    closeModal(el.starryModal);
    releaseMemoryVideo();
    state.currentItem = null;
    state.currentSpotIsNew = false;
    state.returnToCardAfterMemory = false;
    document.body.classList.remove("concert-mode");
    sound.restoreAfterConcert();

    state.visitedIds.clear();
    state.glowstickPresented = false;
    state.glowstickAnimating = false;
    state.cardRevealed = false;
    state.greyGuardClicks = 0;
    state.greyAfterClicks = 0;
    state.candleBlown = false;

    const glowstickEl = $("propGlowstick");
    if (glowstickEl) glowstickEl.classList.remove("is-presented", "is-presenting");

    clearTimeout(greyJumpStartTimer);
    greyJumpStartTimer = null;
    document.body.classList.remove("grey-cat-landed");
    el.greyCatBtn.classList.remove("is-jumping-up", "is-seated");
    el.greyCatBtn.disabled = true;
    el.tableCardBtn.classList.remove("is-revealed");
    el.cakeCandleBtn.classList.remove("is-blown");
    el.cakeHint.textContent = CFG.birthdayCard.candlePrompt || "吹个小蜡烛许愿";
    const greyNameplate = el.greyCatBtn.querySelector(".cat-nameplate");
    if (greyNameplate) greyNameplate.textContent = "招财 · 压着底卡";

    updateProgressUI();
    setPhase("opening");
    panToRatio(0.5, true);
    setWhisper("black", CFG.cats.black.name, CFG.openingNote.peekHint);
  }

  /* ----------------------------- 绑定事件 ----------------------------- */
  function bindEvents() {
    el.btnSoundToggle.addEventListener("click", () => {
      const muted = sound.toggleMute();
      el.btnSoundToggle.textContent = muted ? "🔇" : "🔊";
    });

    // 点一下猫咪对话框本身可立刻收起（再次点猫会重新弹出）
    el.whisper.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.phase === "opening") {
        openOpeningNote();
        return;
      }
      clearTimeout(state.whisperHideTimer);
      el.whisper.classList.add("is-hidden");
    });

    el.btnReset.addEventListener("click", resetExperience);
    el.shardTrayBtn.addEventListener("click", openPuzzleDrawer);

    el.kitchenDoorBtn.addEventListener("click", () => {
      if (suppressClickAfterDrag) return;
      sound.startBgm();
      sound.playPropPop("kitchen");
      const lines = (CFG.kitchenDoor && CFG.kitchenDoor.lines) || CFG.kitchenDoorLines || [];
      if (!lines.length) return;
      const line = lines[state.kitchenClickCount % lines.length];
      state.kitchenClickCount++;
      setWhisper("kitchen", (CFG.kitchenDoor && CFG.kitchenDoor.speaker) || "厨房门后", line);
    });

    el.blackCatBtn.addEventListener("click", () => {
      if (suppressClickAfterDrag) return;
      if (state.phase === "opening") {
        openOpeningNote();
        return;
      }
      sound.startBgm();
      sound.playMeow("black");
      el.blackCatBtn.classList.remove("is-happy");
      void el.blackCatBtn.offsetWidth;
      el.blackCatBtn.classList.add("is-happy");

      const pool = state.cardRevealed ? CFG.cats.black.allDoneLines : CFG.cats.black.idleLines;
      const line = pool[state.blackClickCount % pool.length];
      state.blackClickCount++;
      setWhisper("black", CFG.cats.black.name, line);
    });

    el.btnAcceptNote.addEventListener("click", acceptOpeningNote);
    el.noteModal.addEventListener("click", (e) => {
      if (e.target === el.noteModal) acceptOpeningNote();
    });
    el.tuckedNoteBtn.addEventListener("click", () => {
      if (!suppressClickAfterDrag) openOpeningNote();
    });

    // 桌上的拍立得胶片相册（鼠标移到相机上即提前预热前 3 张胶片，点开秒出图）
    if (el.propPolaroid) {
      const warmFirstFew = () => {
        const photos = CFG.filmGallery && CFG.filmGallery.photos;
        if (!photos) return;
        for (let i = 0; i < Math.min(3, photos.length); i++) preloadFilmPhoto(photos[i]);
      };
      el.propPolaroid.addEventListener("pointerenter", warmFirstFew, { once: true });
      el.propPolaroid.addEventListener("click", () => {
        if (suppressClickAfterDrag) return;
        openFilmGallery();
      });
    }

    // 桌上的粉色 29/30 树莓生日蛋糕（纯彩蛋互动，文案读取自 config.js）
    if (el.propCake) {
      el.propCake.addEventListener("click", () => {
        if (suppressClickAfterDrag) return;
        const cakeLines = (CFG.cakeEasterEgg && CFG.cakeEasterEgg.lines) || [];
        sound.startBgm();
        sound.playBirthdayChime();
        const rect = el.propCake.getBoundingClientRect();
        spawnSparkleBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.25, 24);
        if (!cakeLines.length) return;
        const item = cakeLines[state.cakeClickCount % cakeLines.length];
        state.cakeClickCount++;
        const speaker = item.who === "grey" && document.body.classList.contains("grey-cat-landed") ? "grey" : "black";
        setWhisper(speaker, speaker === "grey" ? CFG.cats.grey.name : CFG.cats.black.name, item.text, { durationMs: 2800 });
      });
    }
    if (el.btnCloseFilm) el.btnCloseFilm.addEventListener("click", closeFilmGallery);
    if (el.btnFilmCollect) el.btnFilmCollect.addEventListener("click", closeFilmGallery);
    if (el.filmModal) {
      el.filmModal.addEventListener("click", (e) => {
        if (e.target === el.filmModal) closeFilmGallery();
      });
    }
    if (el.btnFilmPrev) {
      el.btnFilmPrev.addEventListener("click", () => {
        sound.playPaperRustle();
        renderFilmGallery(filmActiveIndex - 1);
      });
    }
    if (el.btnFilmNext) {
      el.btnFilmNext.addEventListener("click", () => {
        sound.playPaperRustle();
        renderFilmGallery(filmActiveIndex + 1);
      });
    }

    // 房间 & 餐桌记忆点（荧光棒第一次点击先从桌底跃上餐桌展示，再点才播放实况）
    el.memorySpots.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (suppressClickAfterDrag) return;
        const id = btn.getAttribute("data-item-id");
        if (id === "glowstick" && !state.glowstickPresented) {
          if (state.glowstickAnimating) return;
          state.glowstickAnimating = true;
          state.glowstickPresented = true;
          sound.startBgm();
          sound.playPropPop("glowstick");
          btn.classList.add("is-presented", "is-presenting");
          const rect = btn.getBoundingClientRect();
          spawnSparkleBurst(rect.left + rect.width * 0.6, rect.top + rect.height * 0.4, 24);
          setWhisper(
            "black",
            CFG.cats.black.name,
            CFG.glowstickRevealLine || "咦！桌底地板上藏着东安湖那晚的荧光棒，再点一下听合唱吧～"
          );
          window.setTimeout(() => {
            btn.classList.remove("is-presenting");
            state.glowstickAnimating = false;
          }, 940);
          return;
        }
        if (id === "glowstick" && state.glowstickAnimating) return;
        openMemorySpot(id, btn);
      });
    });

    // 招财落桌后恢复互动，并露出桌上的底卡。
    el.greyCatBtn.addEventListener("animationend", (event) => {
      if (event.target === el.greyCatBtn && event.animationName === "greyCatJumpOnTable" &&
          el.greyCatBtn.classList.contains("is-jumping-up")) {
        seatGreyCat();
      }
    });

    // 招财点击
    el.greyCatBtn.addEventListener("click", () => {
      if (suppressClickAfterDrag) return;
      sound.startBgm();
      sound.playMeow("grey");

      if (!state.cardRevealed) {
        const guardLines = CFG.cats.grey.guardingLines;
        if (state.greyGuardClicks < guardLines.length) {
          setWhisper("grey", CFG.cats.grey.name, guardLines[state.greyGuardClicks]);
          state.greyGuardClicks++;
        } else {
          // 连续戳三次，傲娇招财提前把最终画卡扒出来（顺便收齐剩余碎片）
          CFG.tableItems.forEach((it) => state.visitedIds.add(it.id));
          updateProgressUI();
          revealBirthdayCardByGreyCat();
        }
      } else {
        const afterLines = CFG.cats.grey.afterCardLines;
        if (state.greyAfterClicks > 0 && state.greyAfterClicks % 2 === 1) {
          openGreyCatCameo();
        } else {
          setWhisper("grey", CFG.cats.grey.name, afterLines[state.greyAfterClicks % afterLines.length]);
        }
        state.greyAfterClicks++;
      }
    });

    // 桌上的最终画卡
    el.tableCardBtn.addEventListener("click", () => {
      if (suppressClickAfterDrag) return;
      if (!state.cardRevealed) {
        el.greyCatBtn.click();
        return;
      }
      openBirthdayCard(true);
    });

    // 实况弹窗控制
    el.btnCloseMemory.addEventListener("click", closeMemoryModal);
    el.btnPutBack.addEventListener("click", closeMemoryModal);
    el.memoryModal.addEventListener("click", (e) => {
      if (e.target === el.memoryModal) closeMemoryModal();
    });

    el.btnVideoPlayPause.addEventListener("click", () => {
      if (el.memoryVideo.paused) {
        el.memoryVideo.play().catch(() => {});
        el.btnVideoPlayPause.textContent = "⏸";
      } else {
        el.memoryVideo.pause();
        el.btnVideoPlayPause.textContent = "▶";
      }
    });

    el.btnVideoSound.addEventListener("click", () => {
      el.memoryVideo.muted = !el.memoryVideo.muted;
      updateVideoSoundButton();
    });

    el.btnBonusToggle.addEventListener("click", () => {
      const item = state.currentItem || {};
      state.showingBonusPhoto = !state.showingBonusPhoto;
      el.memoryBonusImg.hidden = !state.showingBonusPhoto;
      el.memoryVideo.hidden = state.showingBonusPhoto;
      el.btnBonusToggle.textContent = state.showingBonusPhoto
        ? item.bonusBackLabel || "🎬 回到实况"
        : item.bonusToggleLabel || "📷 看看珍藏合影";
    });

    // 碎片进度抽屉弹窗
    el.btnCloseDrawer.addEventListener("click", () => closeModal(el.puzzleDrawerModal));
    el.btnDrawerKeepLooking.addEventListener("click", () => closeModal(el.puzzleDrawerModal));
    el.puzzleDrawerModal.addEventListener("click", (e) => {
      if (e.target === el.puzzleDrawerModal) closeModal(el.puzzleDrawerModal);
    });
    el.btnDrawerAssemble.addEventListener("click", () => {
      closeModal(el.puzzleDrawerModal);
      if (!state.cardRevealed) revealBirthdayCardByGreyCat();
      openBirthdayCard(true);
    });

    // 终幕录音画弹窗内交互
    el.btnCloseCard.addEventListener("click", closeBirthdayCard);
    el.cardModal.addEventListener("click", (e) => {
      if (e.target === el.cardModal) closeBirthdayCard();
    });
    el.btnVoicePlay.addEventListener("click", toggleVoicePlayback);
    el.btnOpenStarryWindow.addEventListener("click", openStarryWindow);
    el.btnReplayAssembly.addEventListener("click", playPaintingAssembly);
    el.cakeCandleBtn.addEventListener("click", toggleCandle);

    // 终幕星空 5 帧动画控制
    if (el.btnBackToCard) el.btnBackToCard.addEventListener("click", () => closeStarryWindow(true));
    el.starryModal.addEventListener("click", (e) => {
      if (e.target === el.starryModal) closeStarryWindow(false);
    });
    el.starryShotDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-shot"));
        if (starryCinema) starryCinema.goToShot(idx);
      });
    });

    window.addEventListener("keydown", (e) => {
      if (el.filmModal && el.filmModal.classList.contains("is-open")) {
        if (e.key === "ArrowLeft") {
          sound.playPaperRustle();
          renderFilmGallery(filmActiveIndex - 1);
          return;
        }
        if (e.key === "ArrowRight") {
          sound.playPaperRustle();
          renderFilmGallery(filmActiveIndex + 1);
          return;
        }
      }
      if (e.key !== "Escape") return;
      if (el.starryModal.classList.contains("is-open")) closeStarryWindow(false);
      else if (el.memoryModal.classList.contains("is-open")) closeMemoryModal();
      else if (el.filmModal && el.filmModal.classList.contains("is-open")) closeFilmGallery();
      else if (el.puzzleDrawerModal.classList.contains("is-open")) closeModal(el.puzzleDrawerModal);
      else if (el.cardModal.classList.contains("is-open")) closeBirthdayCard();
      else if (el.noteModal.classList.contains("is-open")) acceptOpeningNote();
    });
  }

  /* ----------------------------- 柔和暖光浮尘 & 礼花粒子 ----------------------------- */
  const ambientMotes = [];
  const sparkles = [];

  function initAmbientCanvas() {
    const canvas = el.ambientCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 24; i++) {
      ambientMotes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.08 - Math.random() * 0.18,
        alpha: 0.16 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2
      });
    }

    let frameId = null;

    function loop() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const isConcert = document.body.classList.contains("concert-mode");

      ambientMotes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.02;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;

        const a = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, isConcert ? m.r * 1.45 : m.r, 0, Math.PI * 2);
        ctx.fillStyle = isConcert
          ? `rgba(118, 214, 255, ${a * 1.25})`
          : `rgba(255, 232, 174, ${a})`;
        ctx.fill();
      });

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.04;
        s.life -= 0.014;
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.rgb}, ${Math.max(0, s.life)})`;
        ctx.fill();
      }

      frameId = requestAnimationFrame(loop);
    }

    syncAmbientCanvas = () => {
      const covered = el.memoryModal.classList.contains("is-open") || el.starryModal.classList.contains("is-open");
      if (document.hidden || covered) {
        if (frameId !== null) {
          cancelAnimationFrame(frameId);
          frameId = null;
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
          sparkles.length = 0;
        }
      } else if (frameId === null) {
        frameId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", syncAmbientCanvas);
    syncAmbientCanvas();
  }

  function spawnSparkleBurst(cx, cy, count) {
    const palette = ["255, 214, 128", "242, 138, 122", "255, 246, 214", "178, 224, 255"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.1 + Math.random() * 2.8;
      sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: 1.8 + Math.random() * 2.4,
        life: 0.9 + Math.random() * 0.4,
        rgb: palette[i % palette.length]
      });
    }
  }

  /* ----------------------------- 启动 ----------------------------- */
  hydrateStaticContent();
  bindEvents();
  initPanoramaPan();
  initAmbientCanvas();
})();

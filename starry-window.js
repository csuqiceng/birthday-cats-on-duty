/**
 * ============================================================================
 * 🌙 方案 E 终幕动画：《一起从房间看星空与月亮》
 * ============================================================================
 * 严格延续 dining-room-bg.jpg 的吉卜力暖色水彩与深胡桃木画风：
 * - 五张手绘分镜与实时窗帘、小猫跳跃、流星和微萤。
 */
(function () {
  "use strict";

  const BASE_SHOTS = [
    {
      id: "shot1",
      tag: "FRAME 01 / 05",
      durationMs: 4600,
      caption: "拼完最后一帧，晚风轻轻推开了房间里的木窗。"
    },
    {
      id: "shot2",
      tag: "FRAME 02 / 05",
      durationMs: 4800,
      caption: "热菜还在桌上冒着气，罗小黑和小灰猫也悄悄跳上了窗台。"
    },
    {
      id: "shot3",
      tag: "FRAME 03 / 05",
      durationMs: 5200,
      caption: "流星划过银河的时候，我偷偷许了个和你有关的愿望。",
      triggerMeteor: true
    },
    {
      id: "shot4",
      tag: "FRAME 04 / 05",
      durationMs: 5000,
      caption: "你靠在我肩头笑起来的那一秒，连月亮都变得更亮了。"
    },
    {
      id: "shot5",
      tag: "FRAME 05 / 05 · 终幕",
      durationMs: 999999,
      caption: "新的一岁，继续在我们的房间里，一起看遍所有星空和月亮。",
      showTitle: true
    }
  ];

  function getConfiguredShots() {
    const cfgShots = window.CATS_ON_DUTY_CONFIG?.starryFinale?.shots;
    if (!Array.isArray(cfgShots)) return BASE_SHOTS;
    return BASE_SHOTS.map((base, idx) => ({
      ...base,
      tag: cfgShots[idx]?.tag || base.tag,
      caption: cfgShots[idx]?.caption || base.caption
    }));
  }

  const SHOTS = getConfiguredShots();

  // Silhouettes traced against the 1672 × 941 opening artwork.
  const OPENING_ACTORS = [
    {
      x: 686,
      y: 515,
      direction: -1,
      silhouette: `
        M600 941 L599 876 Q596 852 591 839 Q582 838 583 817 L579 775
        Q576 745 572 723 Q556 716 561 699 Q551 688 563 669
        Q563 652 574 634 L581 606 Q582 573 592 551 Q606 527 644 513
        Q654 509 661 494 L672 486 Q651 475 642 463 Q625 454 628 443
        Q620 437 623 421 Q627 413 630 400 Q635 387 647 381
        Q663 370 683 369 Q692 360 704 372 Q725 363 739 379
        Q750 393 746 409 L746 420 Q757 423 752 436 L742 449
        Q740 473 731 479 L719 483 L721 492 Q727 497 727 508
        Q752 517 765 532 Q779 552 774 575 Q778 587 770 611
        Q765 642 757 663 Q762 675 751 685 Q749 709 742 716
        Q746 754 746 781 Q746 811 751 840 Q754 888 748 941 Z
      `
    },
    {
      x: 958,
      y: 552,
      direction: 1,
      silhouette: `
        M870 941 L879 897 Q885 877 884 850 Q877 845 865 854 L853 865
        Q853 874 847 885 Q835 891 828 878 Q819 872 823 855
        Q825 846 843 832 Q857 811 866 786 L875 772
        Q859 764 866 744 Q861 739 871 723 Q863 714 866 698
        Q862 690 872 679 L874 647 Q871 621 874 608
        Q875 588 895 574 L907 567 Q902 553 919 540 L928 531
        Q922 528 913 523 Q904 519 908 510 L909 495
        Q915 489 914 480 Q909 467 919 456 Q922 441 938 434
        Q952 427 966 432 Q986 434 998 448 Q1011 459 1017 472
        Q1024 485 1025 496 Q1024 509 1015 513
        Q1032 530 1038 552 Q1055 568 1056 590 Q1064 608 1058 626
        L1051 645 Q1056 665 1057 682 Q1070 704 1073 721
        Q1079 735 1073 752 Q1072 770 1062 777 L1058 806
        L1052 838 Q1051 849 1048 859 Q1052 880 1056 904 L1060 941 Z
      `
    }
  ];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  class StarryWindowCinema {
    constructor(options) {
      this.canvas = options.canvas;
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.onShotChange = options.onShotChange || (() => {});
      this.onMeteorClick = options.onMeteorClick || (() => {});

      this.width = 1280;
      this.height = 720;
      this.running = false;
      this.rafId = null;

      this.shotIndex = 0;
      this.shotStartTime = 0;
      this.globalTime = 0;
      this.lastTs = 0;
      this.secondMeteorPending = false;

      this.meteors = [];
      this.fireflies = [];

      this.frameImages = [];
      this.paintedSky = new Path2D("M318 96 H965 V456 H836 L800 346 L675 305 L574 278 L470 285 L420 380 L406 456 H318 Z");
      this.openingPlate = new Image();
      this.openingActors = OPENING_ACTORS.map((actor) => ({ ...actor, mask: new Path2D(actor.silhouette) }));
      this.transitionCanvas = document.createElement("canvas");
      this.transitionCanvas.width = this.width;
      this.transitionCanvas.height = this.height;
      this.transitionCtx = this.transitionCanvas.getContext("2d");

      this.whiteCatImage = new Image();
      this.lxhImg = new Image();
      this.lxhImg.src = "./art/cat-luoxiaohei.png";
      this.previousShotIndex = null;

      this._initFireflies();
      this._bindCanvasClick();
    }

    preload() {
      if (this.frameImages.length) return;
      this.frameImages = SHOTS.map((_, index) => {
        const image = new Image();
        image.src = `./art/finale/frame-0${index + 1}.jpg?v=beret-1`;
        return image;
      });
      this.openingPlate.src = "./art/finale/opening-plate.jpg?v=beret-1";
      this.whiteCatImage.src = "./art/finale/cat-white.png";
    }

    _initFireflies() {
      for (let i = 0; i < 28; i++) {
        this.fireflies.push({
          x: 180 + Math.random() * 920,
          y: 120 + Math.random() * 380,
          vx: (Math.random() - 0.5) * 14,
          vy: -6 - Math.random() * 14,
          r: 1.6 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    _bindCanvasClick() {
      if (!this.canvas) return;
      this.canvas.addEventListener("click", (e) => {
        if (!this.running) return;
        const rect = this.canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * this.width;
        const cy = ((e.clientY - rect.top) / rect.height) * this.height;
        const view = this._paintedView(SHOTS[this.shotIndex], this._shotElapsed());
        const x = (cx - this.width / 2 - view.panX) / view.zoom + this.width / 2;
        const y = (cy - this.height / 2 - view.panY) / view.zoom + this.height / 2;

        if (this.ctx.isPointInPath(this.paintedSky, x, y)) {
          this.spawnMeteor(x, y);
          this.onMeteorClick();
        }
      });
    }

    spawnMeteor(startX, startY) {
      this.meteors.push({
        x: startX ?? 320 + Math.random() * 580,
        y: startY ?? 75 + Math.random() * 140,
        vx: -290 - Math.random() * 140,
        vy: 125 + Math.random() * 75,
        life: 1.0,
        len: 95 + Math.random() * 65
      });
    }

    start(fromShot = 0) {
      if (!this.ctx) return;
      this.preload();
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      this.running = true;
      this.lastTs = performance.now();
      this.goToShot(fromShot);
      this.previousShotIndex = null;
      cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this.rafId);
    }

    goToShot(idx) {
      const clamped = Math.max(0, Math.min(SHOTS.length - 1, idx));
      this.previousShotIndex = this.running && clamped !== this.shotIndex ? this.shotIndex : null;
      this.shotIndex = clamped;
      this.shotStartTime = this.globalTime;
      this.meteors.length = 0;

      const shot = SHOTS[clamped];
      this.secondMeteorPending = shot.triggerMeteor === true;
      this.onShotChange(clamped, shot, SHOTS.length);
      if (shot.triggerMeteor) this.spawnMeteor(875, 132);

      if (shot.id === "shot4") {
        this.fireflies.forEach((fly, index) => {
          const left = index < this.fireflies.length / 2;
          fly.x = (left ? 339 : 857) + Math.random() * (left ? 45 : 79);
          fly.y = 400 + Math.random() * 43;
          fly.vx = (Math.random() - 0.5) * 3;
          fly.vy = -17 - Math.random() * 27;
          fly.r = 1.25 + Math.random() * 1.35;
        });
      }
    }

    _shotElapsed() {
      return this.globalTime - this.shotStartTime;
    }

    _loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.globalTime += dt;

      if (this.shotIndex < SHOTS.length - 1 && this._shotElapsed() * 1000 >= SHOTS[this.shotIndex].durationMs) {
        this.goToShot(this.shotIndex + 1);
      }

      if (this.secondMeteorPending && this._shotElapsed() >= 1.35) {
        this.secondMeteorPending = false;
        this.spawnMeteor(780, 142);
      }

      const shot = SHOTS[this.shotIndex];
      this._updateEntities(dt);
      this._renderPainted(shot);

      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }

    _updateEntities(dt) {
      this.fireflies.forEach((f) => {
        f.x += f.vx * dt + Math.sin(this.globalTime * 1.4 + f.phase) * 7 * dt;
        f.y += f.vy * dt;
        f.phase += dt * 2.2;
        if (f.y < 60) {
          f.y = 480;
          f.x = 180 + Math.random() * 920;
        }
      });

      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt * 0.92;
        if (m.life <= 0) this.meteors.splice(i, 1);
      }
    }

    _hasPaintedFrame(index) {
      const image = this.frameImages[index];
      return Boolean(image?.complete && image.naturalWidth);
    }

    _paintedView(shot, elapsed) {
      if (shot.id !== "shot1") return { zoom: 1, panX: 0, panY: 0 };
      const walk = easeInOut(Math.min(1, elapsed / 2.7));
      return { zoom: lerp(1.035, 1, walk), panX: 0, panY: 8 * (1 - walk) };
    }

    _renderPainted(shot) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (!this._hasPaintedFrame(this.shotIndex)) {
        ctx.fillStyle = "#0c1328";
        ctx.fillRect(0, 0, this.width, this.height);
        return;
      }

      const elapsed = this._shotElapsed();
      const transition = easeInOut(Math.min(1, elapsed / 0.65));
      const previous = this.previousShotIndex;
      const blend = transition < 1 && previous !== null && this._hasPaintedFrame(previous);

      this._drawPaintedScene(ctx, this.shotIndex, shot, elapsed, true);

      if (blend) {
        const previousShot = SHOTS[previous];
        const end = previousShot.durationMs / 1000;
        this.transitionCtx.clearRect(0, 0, this.width, this.height);
        this._drawPaintedScene(this.transitionCtx, previous, previousShot, end, false);
        ctx.save();
        ctx.globalAlpha = 1 - transition;
        ctx.drawImage(this.transitionCanvas, 0, 0);
        ctx.restore();
      }

      if (shot.showTitle) this._drawPaintedTitle(ctx, easeInOut(Math.min(1, elapsed / 2)));
    }

    _drawPaintedScene(ctx, index, shot, elapsed, active) {
      const image = this.frameImages[index];
      const view = this._paintedView(shot, elapsed);
      ctx.save();
      ctx.translate(this.width / 2 + view.panX, this.height / 2 + view.panY);
      ctx.scale(view.zoom, view.zoom);
      ctx.translate(-this.width / 2, -this.height / 2);
      const walking =
        active && index === 0 && elapsed < 2.75 && this.openingPlate.complete && this.openingPlate.naturalWidth;
      const background = walking ? this.openingPlate : image;
      ctx.drawImage(background, 0, 0, this.width, this.height);

      if (active && !shot.showTitle) this._movePaintedWindow(ctx, background, shot, elapsed);
      if (walking) this._drawOpeningWalk(ctx, image, elapsed);

      if (active) {
        ctx.save();
        ctx.clip(this.paintedSky);
        const fireflies = index === 3 ? easeInOut(Math.min(1, elapsed / 1.7)) : 0;
        this._drawMeteorsAndFireflies(ctx, { fireflies });
        ctx.restore();
      }

      if (index > 0) this._drawPaintedCats(ctx, elapsed, index === 1);
      ctx.restore();
    }

    _drawOpeningWalk(ctx, image, elapsed) {
      const progress = easeInOut(Math.min(1, elapsed / 2.5));
      const distance = 1 - progress;
      const step = Math.sin(elapsed * 7.4) * 6 * Math.sin(Math.PI * progress);
      ctx.save();
      ctx.scale(this.width / 1672, this.height / 941);

      for (const actor of this.openingActors) {
        const scale = 1 + distance * 0.1;
        ctx.save();
        ctx.translate(actor.x + actor.direction * distance * 62, actor.y + distance * 153 + actor.direction * step);
        ctx.scale(scale, scale);
        ctx.translate(-actor.x, -actor.y);
        ctx.clip(actor.mask);
        ctx.drawImage(image, 0, 0, 1672, 941);
        ctx.restore();
      }

      if (elapsed > 2.5) {
        ctx.globalAlpha = (elapsed - 2.5) / 0.25;
        ctx.drawImage(image, 0, 0, 1672, 941);
      }
      ctx.restore();
    }

    _movePaintedWindow(ctx, image, shot, elapsed) {
      const sx = image.naturalWidth / this.width;
      const sy = image.naturalHeight / this.height;
      const opening = shot.id === "shot1" ? 1 - easeInOut(Math.min(1, elapsed / 1.8)) : 0;

      const points = [0, 76, 140, 227, 300];
      for (const side of [1, -1]) {
        const anchor = side === 1 ? 88 : 1192;
        const left = side === 1 ? anchor : anchor - 300;
        const phase = side === 1 ? 0 : 1.7;
        for (let y = 77; y < 500; y += 9) {
          const distance = (y - 77) / 423;
          const envelope = Math.sin(Math.PI * distance);
          const sway = Math.sin(this.globalTime * 2.05 + phase - distance * 3.2) * 7 * envelope;
          const sash = Math.min(1, (y - 77) / 18, (500 - y) / 28);
          const swing = opening * 42 * sash;
          const moved = [0, 76 + sway, 140, 227 + swing, 300];
          const height = Math.min(10, 500 - y);
          for (let i = 0; i < points.length - 1; i++) {
            const sourceLeft = side === 1 ? left + points[i] : anchor - points[i + 1];
            const targetLeft = side === 1 ? left + moved[i] : anchor - moved[i + 1];
            ctx.drawImage(
              image,
              sourceLeft * sx,
              y * sy,
              (points[i + 1] - points[i]) * sx,
              height * sy,
              targetLeft,
              y,
              moved[i + 1] - moved[i],
              height
            );
          }
        }
      }
    }

    _drawPaintedCats(ctx, elapsed, jumping) {
      const cats = [
        { image: this.lxhImg, x: 348, width: 68, direction: 1, delay: 0 },
        { image: this.whiteCatImage, x: 927, width: 81, direction: -1, delay: 0.14, margin: 5 }
      ];

      for (const cat of cats) {
        if (!cat.image.complete || !cat.image.naturalWidth) continue;
        const progress = jumping ? Math.min(1, (elapsed - 0.48 - cat.delay) / 0.64) : 1;
        if (progress <= 0) continue;
        const arc = Math.sin(Math.PI * progress);
        const height = (cat.width * cat.image.naturalHeight) / cat.image.naturalWidth;
        const x = cat.x - cat.direction * (1 - progress) * 107;
        const y = 485 + (cat.margin ?? 0) + (1 - progress) * 131 - arc * 144;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(cat.direction * arc * 0.16);
        ctx.scale(1 - arc * 0.08, 1 + arc * 0.08);
        ctx.shadowColor = "rgba(18, 12, 16, 0.52)";
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(cat.image, -cat.width / 2, -height, cat.width, height);
        ctx.restore();
      }
    }

    _drawMeteorsAndFireflies(ctx, shot) {
      this.meteors.forEach((m) => {
        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / norm) * m.len;
        const ty = m.y - (m.vy / norm) * m.len;
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 252, 232, ${m.life})`);
        grad.addColorStop(0.35, `rgba(255, 224, 152, ${m.life * 0.65})`);
        grad.addColorStop(1, "rgba(255, 224, 152, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 245, ${m.life})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (shot.fireflies > 0.05) {
        this.fireflies.forEach((f) => {
          const glow = (0.5 + 0.5 * Math.sin(f.phase)) * shot.fireflies;
          const fg = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.r * 4.5);
          fg.addColorStop(0, `rgba(255, 240, 178, ${glow})`);
          fg.addColorStop(1, "rgba(255, 220, 130, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 246, 206, ${glow * 0.86})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 0.48, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    _drawPaintedTitle(ctx, alpha) {
      const titleText = window.CATS_ON_DUTY_CONFIG?.starryFinale?.finaleTitle || "乖宝，生日快乐。";
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '600 50px "Kaiti SC", "STKaiti", "Songti SC", serif';
      ctx.shadowColor = "#091122";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#fff2d6";
      ctx.fillText(titleText, this.width * 0.5, 202);
      ctx.restore();
    }
  }

  window.StarryWindowCinema = StarryWindowCinema;
})();

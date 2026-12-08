/* ==========================================================================
   main.js —— 全站交互脚本
   模块：页头滚动 / 移动菜单 / 滚动显现 / 数字滚动 / 名录筛选
         / 音频播放器 / 视频容错 / 寄语表单与本地存储 / 回到顶部
   说明：全部使用原生 JavaScript，不依赖任何第三方库。
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     工具函数
     ------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.prototype.slice.call(ctx.querySelectorAll(sel));

  /**
   * 节流：限制函数在指定间隔内最多执行一次（用于 scroll 事件）
   */
  function throttle(fn, wait) {
    let last = 0;
    let timer = null;
    return function () {
      const now = Date.now();
      const remaining = wait - (now - last);
      if (remaining <= 0) {
        last = now;
        fn.apply(this, arguments);
      } else if (!timer) {
        timer = setTimeout(() => {
          timer = null;
          last = Date.now();
          fn.apply(this, arguments);
        }, remaining);
      }
    };
  }

  /* ==================================================================
     1. 页头：滚动超过阈值后加上实底背景
     ================================================================== */
  (function headerScroll() {
    const header = $('#siteHeader');
    if (!header) return;

    const onScroll = throttle(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }, 120);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /* ==================================================================
     2. 移动端导航：汉堡按钮 + 点击空白处收起
     ================================================================== */
  (function mobileNav() {
    const toggle = $('#navToggle');
    const nav = $('#siteNav');
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });

    // 点击导航项后自动收起
    $$('a', nav).forEach((a) => a.addEventListener('click', close));

    // 点击导航区域之外收起
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      close();
    });

    // Esc 键收起
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  })();

  /* ==================================================================
     3. 滚动显现：元素进入视口后添加 is-visible
     ================================================================== */
  (function revealOnScroll() {
    const items = $$('.reveal');
    if (!items.length) return;

    // 浏览器不支持 IntersectionObserver 时直接全部显示，保证内容可见
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target); // 只触发一次
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((el) => io.observe(el));
  })();

  /* ==================================================================
     4. 数字滚动：进入视口后从 0 递增到 data-target
     ================================================================== */
  (function counters() {
    const nums = $$('.js-count');
    if (!nums.length) return;

    function run(el) {
      const target = Number(el.dataset.target) || 0;
      const duration = 1600;
      const start = performance.now();

      function frame(now) {
        const p = Math.min(1, (now - start) / duration);
        // easeOutCubic：先快后慢，读起来更自然
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('zh-CN');
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      nums.forEach((el) => (el.textContent = el.dataset.target));
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          run(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    nums.forEach((el) => io.observe(el));
  })();

  /* ==================================================================
     5. 名录筛选：按 data-category 显示 / 隐藏卡片
     ================================================================== */
  (function heritageFilter() {
    const group = $('.filters');
    const grid = $('#heritageGrid');
    if (!group || !grid) return;

    const cards = $$('.card', grid);
    const countEl = $('#filterCount');

    function apply(filter) {
      let shown = 0;

      cards.forEach(function (card) {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-in');

        if (match) {
          shown += 1;
          // 重新触发入场动画
          void card.offsetWidth;
          card.classList.add('is-in');
        }
      });

      if (countEl) countEl.innerHTML = '当前显示 <b>' + shown + '</b> 个项目';
    }

    group.addEventListener('click', function (e) {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      $$('.filter-btn', group).forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      apply(btn.dataset.filter);
    });
  })();

  /* ==================================================================
     6. 音频播放器：自定义波形、进度、时间
     ================================================================== */
  (function audioPlayer() {
    const player = $('#player');
    const audio = $('#bgm');
    if (!player || !audio) return;

    const playBtn = $('#playBtn');
    const wave = $('#wave');
    const bar = $('#bar');
    const barFill = $('#barFill');
    const timeNow = $('#timeNow');
    const timeAll = $('#timeAll');

    const BAR_COUNT = 64;
    const bars = [];

    /* 生成波形柱：高度随机，形成自然的声波轮廓 */
    for (let i = 0; i < BAR_COUNT; i++) {
      const b = document.createElement('b');
      const h = 18 + Math.random() * 70;
      b.style.height = h + '%';
      // 每根柱子的动画时长略不同，避免整齐划一
      b.style.animationDelay = (Math.random() * 1.1).toFixed(2) + 's';
      b.style.animationDuration = (0.75 + Math.random() * 0.7).toFixed(2) + 's';
      wave.appendChild(b);
      bars.push(b);
    }

    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function syncUI() {
      const dur = audio.duration || 0;
      const cur = audio.currentTime || 0;
      const pct = dur ? (cur / dur) * 100 : 0;

      barFill.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', Math.round(pct));
      timeNow.textContent = fmt(cur);
      if (dur) timeAll.textContent = fmt(dur);

      // 已播放的波形柱变色
      const passed = Math.floor((pct / 100) * BAR_COUNT);
      bars.forEach(function (b, i) {
        b.classList.toggle('is-past', i < passed);
      });
    }

    function toggle() {
      if (audio.paused) {
        audio
          .play()
          .then(function () {
            player.classList.add('is-playing');
            playBtn.setAttribute('aria-pressed', 'true');
          })
          .catch(function () {
            // 自动播放被浏览器拦截，或音频文件缺失
            player.classList.remove('is-playing');
            playBtn.setAttribute('aria-pressed', 'false');
          });
      } else {
        audio.pause();
        player.classList.remove('is-playing');
        playBtn.setAttribute('aria-pressed', 'false');
      }
    }

    /* 按比例跳转 */
    function seekByRatio(ratio) {
      if (!isFinite(audio.duration) || !audio.duration) return;
      audio.currentTime = Math.min(audio.duration - 0.1, Math.max(0, audio.duration * ratio));
      syncUI();
    }

    playBtn.addEventListener('click', toggle);

    audio.addEventListener('timeupdate', syncUI);
    audio.addEventListener('loadedmetadata', syncUI);
    audio.addEventListener('play', function () {
      player.classList.add('is-playing');
    });
    audio.addEventListener('pause', function () {
      player.classList.remove('is-playing');
      playBtn.setAttribute('aria-pressed', 'false');
    });

    /* 点击波形或进度条跳转 */
    [wave, bar].forEach(function (el) {
      el.addEventListener('click', function (e) {
        const rect = el.getBoundingClientRect();
        seekByRatio((e.clientX - rect.left) / rect.width);
      });

      // 键盘：左右方向键微调，回车 / 空格播放暂停
      el.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 3);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          audio.currentTime = Math.max(0, audio.currentTime - 3);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });

    syncUI();
  })();

  /* ==================================================================
     7. 视频容错：文件缺失时给出提示而不是留一片黑
     ================================================================== */
  (function videoFallback() {
    const video = $('#docVideo');
    const note = $('#videoNote');
    if (!video) return;

    function warn(msg) {
      if (note) {
        note.textContent = msg;
        note.style.color = '#f0d9a8';
      }
    }

    const source = video.querySelector('source');
    if (source) {
      source.addEventListener('error', function () {
        warn('演示视频尚未放入 video/ 目录，放入 feiyi.mp4 后刷新即可播放。');
      });
    }

    video.addEventListener('error', function () {
      warn('演示视频尚未放入 video/ 目录，放入 feiyi.mp4 后刷新即可播放。');
    });

    // 播放被拒绝（文件缺失时同样会走到这里）
    video.addEventListener('play', function () {
      if (video.error) {
        warn('演示视频尚未放入 video/ 目录，放入 feiyi.mp4 后刷新即可播放。');
      }
    });
  })();

  /* ==================================================================
     8. 寄语表单：校验 + 保存到 localStorage + 渲染留言墙
     ================================================================== */
  (function messageForm() {
    const form = $('#noteForm');
    if (!form) return;

    const STORAGE_KEY = 'feiyi_notes_v1';
    const notesEl = $('#notes');
    const emptyEl = $('#notesEmpty');
    const countEl = $('#notesCount');
    const toast = $('#formToast');
    const score = $('#score');
    const scoreValue = $('#scoreValue');
    const resetBtn = $('#resetBtn');

    /* ---------- 8.1 读取与保存 ---------- */
    function load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (err) {
        return [];
      }
    }

    function save(list) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 60)));
      } catch (err) {
        /* 隐私模式或空间不足时静默失败，不影响本次展示 */
      }
    }

    /* ---------- 8.2 渲染留言墙 ---------- */
    function escapeHTML(str) {
      return String(str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function formatTime(ts) {
      const d = new Date(ts);
      const pad = (n) => String(n).padStart(2, '0');
      return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) +
        ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    function render() {
      const list = load();

      if (countEl) countEl.textContent = list.length;

      if (!list.length) {
        notesEl.innerHTML = '';
        if (emptyEl) emptyEl.style.display = '';
        return;
      }

      if (emptyEl) emptyEl.style.display = 'none';

      notesEl.innerHTML = list
        .map(function (item) {
          const meta = [item.city, item.role].filter(Boolean).join(' · ');
          return (
            '<article class="note">' +
              '<div class="note__head">' +
                '<span class="note__name">' + escapeHTML(item.name) + '</span>' +
                '<span class="note__from">' + escapeHTML(meta || '匿名访客') + '</span>' +
              '</div>' +
              '<p class="note__text">' + escapeHTML(item.message) + '</p>' +
              '<p class="note__foot">' + formatTime(item.time) +
                ' · 评分 ' + escapeHTML(item.score || '5') + ' 分</p>' +
            '</article>'
          );
        })
        .join('');
    }

    /* ---------- 8.3 校验 ---------- */
    const EMAIL_RE = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;

    function setError(name, msg) {
      const field = form.querySelector('[data-field="' + name + '"]');
      const tip = form.querySelector('[data-error-for="' + name + '"]');
      if (field) field.classList.toggle('has-error', Boolean(msg));
      if (tip) tip.textContent = msg || '';
    }

    function clearErrors() {
      $$('.field', form).forEach((f) => f.classList.remove('has-error'));
      $$('.field__error', form).forEach((p) => (p.textContent = ''));
    }

    function validate() {
      clearErrors();
      let firstBad = null;

      const name = $('#name').value.trim();
      const email = $('#email').value.trim();
      const message = $('#messageText').value.trim();
      const agree = $('#agree').checked;

      if (!name) {
        setError('name', '请填写你的称呼');
        firstBad = firstBad || $('#name');
      } else if (name.length > 20) {
        setError('name', '称呼请控制在 20 字以内');
        firstBad = firstBad || $('#name');
      }

      if (!email) {
        setError('email', '请填写电子邮箱');
        firstBad = firstBad || $('#email');
      } else if (!EMAIL_RE.test(email)) {
        setError('email', '邮箱格式似乎不对，请检查一下');
        firstBad = firstBad || $('#email');
      }

      if (message.length < 5) {
        setError('message', '再多写几个字吧（至少 5 个）');
        firstBad = firstBad || $('#messageText');
      }

      if (!agree) {
        setError('agree', '需要勾选同意后才能提交');
        firstBad = firstBad || $('#agree');
      }

      if (firstBad) firstBad.focus();
      return !firstBad;
    }

    /* ---------- 8.4 输入时即时消除错误提示 ---------- */
    form.addEventListener('input', function (e) {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('has-error')) {
        field.classList.remove('has-error');
        const tip = $('.field__error', field);
        if (tip) tip.textContent = '';
      }
    });

    /* ---------- 8.5 滑块数值 ---------- */
    if (score && scoreValue) {
      score.addEventListener('input', function () {
        scoreValue.textContent = score.value;
      });
    }

    /* ---------- 8.6 提交 ---------- */
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;

      const interests = $$('input[name="interest"]:checked', form).map((i) => i.value);
      const roleEl = $('input[name="role"]:checked', form);

      const item = {
        name: $('#name').value.trim(),
        email: $('#email').value.trim(),
        city: $('#city').value,
        role: roleEl ? roleEl.value : '',
        interest: interests,
        visitDate: $('#visitDate').value,
        score: score ? score.value : '5',
        message: $('#messageText').value.trim(),
        time: Date.now()
      };

      const list = load();
      list.unshift(item); // 新留言置顶
      save(list);
      render();

      // 提示条
      if (toast) {
        toast.textContent = '已收到你的寄语，谢谢。—— ' + item.name;
        toast.classList.add('is-visible');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () {
          toast.classList.remove('is-visible');
        }, 4200);
      }

      // 重置表单，但保留滑块默认值
      form.reset();
      if (scoreValue) scoreValue.textContent = '5';

      // 滚动到留言墙，让用户看到结果
      if (notesEl) {
        notesEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    /* ---------- 8.7 重置时清理提示 ---------- */
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearErrors();
        if (scoreValue) scoreValue.textContent = '5';
        if (toast) toast.classList.remove('is-visible');
      });
    }

    render();
  })();

  /* ==================================================================
     9. 回到顶部
     ================================================================== */
  (function backToTop() {
    const btn = $('#toTop');
    if (!btn) return;

    const onScroll = throttle(function () {
      btn.classList.toggle('is-visible', window.scrollY > 480);
    }, 160);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ==================================================================
     10. 页脚年份：自动更新版权年份
     ================================================================== */
  (function footerYear() {
    const el = $('#year');
    if (!el) return;
    el.textContent = new Date().getFullYear();
  })();

})();

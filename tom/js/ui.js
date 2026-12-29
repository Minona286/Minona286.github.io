class TomUIController {
  constructor() {
    this.canvas = document.getElementById('tom-canvas');
    this.core = new TomCoreEngine(this.canvas);
    window.TomCore = this.core;

    this.currentPage = 0;
    this.isFlipping = false;

    this.pages = [
      {
        leftBottom: { action: 'scratch', img: 'ui/btn_cat_print-60@2x.png' },
        rightTop:   { action: 'eat',     img: 'ui/gumb-bird2-60@2x.png' },
        rightMid:   { action: 'pie',     img: 'ui/gumb-cake2-60@2x.png' }
      },
      {
        leftBottom: { action: 'drink',   img: 'ui/gumb-milk-60@2x.png' },
        rightTop:   { action: 'fart',    img: 'ui/fart@2x.png' },
        rightMid:   { action: 'cymbal',  img: 'ui/gumb-cinele-60@2x.png' }
      }
    ];

    this.promoIcons = [
      { file: 'F_button_angela_btn-angela-v03-noupdate-120.png', name: 'Talking Angela' },
      { file: 'F_button_angela_btn-angelaFree-brw-120.png', name: 'Angela Free' },
      { file: 'F_button_ben_btn-ben-b-brw-120(2).png', name: 'Talking Ben' },
      { file: 'F_button_larry_btn-larry-v2-brw-120(1).png', name: 'Talking Larry' },
      { file: 'F_button_larry_btn-larry-v3-brw-120.png', name: 'Larry Bird' },
      { file: 'F_button_misc_btn-survey-brw-120.png', name: 'Tom Survey' },
      { file: 'F_button_mtt_btn-mtt-v11-brw-120.png', name: 'My Talking Tom' },
      { file: 'F_button_mtt_btn-mtt-v14-brw-240.png', name: 'My Talking Tom HD' },
      { file: 'F_button_pierre_btn-pierre-brw-120.png', name: 'Talking Pierre' },
      { file: 'F_button_pierre_btn-pierre-c-120.png', name: 'Pierre Parrot' },
      { file: 'F_button_pierre_btn-pierre-v002-brw-240.png', name: 'Talking Pierre HD' },
      { file: 'F_button_santa_btn-santa-v2-brw-120.png', name: 'Talking Santa' },
      { file: 'F_button_tbnews_btn-tbnews-v2-brw-120.png', name: 'Tom & Ben News' },
      { file: 'F_button_tom2_btn-tom2-v2-brw-120.png', name: 'Talking Tom 2' }
    ];
    this.currentPromoIndex = Math.floor(Math.random() * this.promoIcons.length);

    this.adSlides = Array.from({ length: 10 }, (_, i) => `ui/ad_${i + 1}.png`);
    this.currentAdIndex = 0;

    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecordingVideo = false;
    this.recStartTime = 0;
    this.recTimerInterval = null;
    this.recAnimInterval = null;
    this.myVideos = [];

    this.featuredVideos = [
      { title: 'Talking Tom I knew you were trouble', author: 'Natsu Dragneel', views: '93 792 просмотров', likes: '72%', dur: '0:38', isNew: false },
      { title: 'Gummy bear', author: 'shae buchan', views: '201 526 просмотров', likes: '74%', dur: '0:32', isNew: false },
      { title: 'Talking Tom ( ОПА ДЖЫКГУРДА )', author: 'Андрей Астахов', views: '10 297 просмотров', likes: '75%', dur: '0:50', isNew: false },
      { title: 'PSY-Gangam Style', author: 'Yura P', views: '4 229 просмотров', likes: '72%', dur: '0:50', isNew: false },
      { title: 'История про Доктора киллера (1part)', author: 'danila767', views: '488 просмотров', likes: '78%', dur: '0:50', isNew: true },
      { title: 'Harlem shake', author: 'mozga VlafwfawNOS', views: '124 просмотра', likes: '100%', dur: '0:30', isNew: true },
      { title: 'Бену звонит Бабка #2', author: 'Firesword Super', views: '490 просмотров', likes: '75%', dur: '0:44', isNew: true }
    ];

    this.init();
  }

  async init() {
    this.bindCanvasInput();
    this.bindHudButtons();
    this.bindModals();
    this.bindSettings();
    this.bindGallery();
    this.bindAds();
    this.rotatePromoIcon();

    const bar = document.getElementById('splash-bar');
    const status = document.getElementById('splash-status');

    await window.TomAudio.preloadAll((done, total) => {
      const pct = Math.round((done / total) * 35);
      bar.style.width = `${pct}%`;
    });

    await this.core.preloadEssential((done, total) => {
      const pct = 35 + Math.round((done / total) * 65);
      bar.style.width = `${pct}%`;
      status.textContent = `Загрузка... ${pct}%`;
    });

    const splash = document.getElementById('splash-screen');
    splash.style.opacity = '0';
    setTimeout(() => {
      splash.classList.add('hidden');
      document.getElementById('hud-top').classList.remove('hidden');
      document.getElementById('hud-bottom').classList.remove('hidden');

      this.core.playIdleMicroAnim('yawn');
      window.TomAudio.playRandomSfx(['p_yawn2_11a.wav', 'p_yawn3_11a.wav']);

      if (!localStorage.getItem('ttc_newsletter_asked')) {
        document.getElementById('modal-newsletter').classList.remove('hidden');
      }
    }, 350);

    this.core.startLoop();
    this.core.preloadBackground();
    this.setupAudioCallbacks();
  }

  setupAudioCallbacks() {
    window.TomAudio.onSpeechStart = () => {
      this.core.enterListenState();
    };
    window.TomAudio.onSpeechCaptured = () => {
      this.core.enterTalkState();
      window.TomAudio.playRepeatedSpeech();
    };
    window.TomAudio.onPlaybackEnd = () => {
      if (this.core.state === 'TALK') {
        this.core.returnToIdle();
      }
    };
  }

  bindCanvasInput() {
    let pointerDown = false;
    let startX = 0;
    let startY = 0;
    let movedDist = 0;
    let lastPetTime = 0;

    const toCanvasCoords = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 640;
      const y = ((clientY - rect.top) / rect.height) * 960;
      return { x, y };
    };

    const unlockMicOnFirstTouch = () => {
      window.TomAudio.enableMicrophone();
      window.removeEventListener('pointerdown', unlockMicOnFirstTouch);
    };
    window.addEventListener('pointerdown', unlockMicOnFirstTouch, { once: true });

    this.canvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      startX = pt.x;
      startY = pt.y;
      movedDist = 0;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!pointerDown) return;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      const dx = pt.x - startX;
      const dy = pt.y - startY;
      movedDist = Math.hypot(dx, dy);

      if (movedDist > 28 && performance.now() - lastPetTime > 450) {
        lastPetTime = performance.now();
        this.core.handlePetting(pt.x, pt.y);
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (movedDist < 22) {
        this.core.handleTap(pt.x, pt.y);
      }
    });
  }

  bindHudButtons() {
    const btnLeft = document.getElementById('btn-action-left');
    const btnRightTop = document.getElementById('btn-action-right-top');
    const btnRightMid = document.getElementById('btn-action-right-mid');

    btnLeft.addEventListener('click', () => {
      this.core.triggerAction(btnLeft.dataset.action);
    });
    btnRightTop.addEventListener('click', () => {
      this.core.triggerAction(btnRightTop.dataset.action);
    });
    btnRightMid.addEventListener('click', () => {
      this.core.triggerAction(btnRightMid.dataset.action);
    });

    document.getElementById('btn-flip').addEventListener('click', () => {
      if (this.isFlipping) return;
      this.isFlipping = true;

      const slots = [
        document.getElementById('slot-left-bottom'),
        document.getElementById('slot-right-top'),
        document.getElementById('slot-right-mid')
      ];
      slots.forEach(s => s.classList.add('flipping'));

      setTimeout(() => {
        this.currentPage = (this.currentPage + 1) % this.pages.length;
        const cfg = this.pages[this.currentPage];

        btnLeft.dataset.action = cfg.leftBottom.action;
        document.getElementById('img-action-left').src = cfg.leftBottom.img;

        btnRightTop.dataset.action = cfg.rightTop.action;
        document.getElementById('img-action-right-top').src = cfg.rightTop.img;

        btnRightMid.dataset.action = cfg.rightMid.action;
        document.getElementById('img-action-right-mid').src = cfg.rightMid.img;
      }, 170);

      setTimeout(() => {
        slots.forEach(s => s.classList.remove('flipping'));
        this.isFlipping = false;
      }, 370);
    });

    document.getElementById('btn-clapper').addEventListener('click', () => {
      const scenes = ['drink', 'eat', 'pie', 'cymbal', 'scratch', 'fart'];
      const pick = scenes[Math.floor(Math.random() * scenes.length)];
      this.core.triggerAction(pick);
    });

    document.getElementById('btn-gift').addEventListener('click', () => {
      this.openModal('modal-gift');
    });

    document.getElementById('btn-promo-icon').addEventListener('click', () => {
      this.currentAdIndex = 0;
      this.renderAdSlide(0);
      this.openModal('modal-ads');
    });

    document.getElementById('btn-rec').addEventListener('click', () => {
      if (this.isRecordingVideo) {
        this.stopVideoRecording();
      } else {
        this.startVideoRecording();
      }
    });

    document.getElementById('btn-gallery').addEventListener('click', () => {
      this.renderGallery('top');
      this.openModal('modal-gallery');
    });

    document.getElementById('btn-info').addEventListener('click', () => {
      this.openModal('modal-info');
    });
  }

  bindModals() {
    const closeNews = () => {
      localStorage.setItem('ttc_newsletter_asked', '1');
      document.getElementById('modal-newsletter').classList.add('hidden');
    };
    document.getElementById('btn-news-yes').addEventListener('click', closeNews);
    document.getElementById('btn-news-no').addEventListener('click', closeNews);

    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-close');
        document.getElementById(targetId).classList.add('hidden');
        this.checkResumeGame();
      });
    });

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      document.getElementById('modal-settings').classList.remove('hidden');
    });

    document.getElementById('btn-open-howto').addEventListener('click', () => {
      document.getElementById('modal-howto').classList.remove('hidden');
    });

    document.getElementById('btn-open-toys').addEventListener('click', () => {
      document.getElementById('modal-gift').classList.remove('hidden');
    });

    document.getElementById('btn-open-website').addEventListener('click', () => {
      this.renderCatalog();
      document.getElementById('modal-catalog').classList.remove('hidden');
    });

    const btnGiftAction = document.getElementById('btn-gift-action');
    if (btnGiftAction) {
      btnGiftAction.addEventListener('click', () => {
        document.getElementById('modal-gift').classList.add('hidden');
        this.renderCatalog();
        document.getElementById('modal-catalog').classList.remove('hidden');
      });
    }
  }

  openModal(id) {
    this.core.isPaused = true;
    window.TomAudio.setListening(false);
    document.getElementById(id).classList.remove('hidden');
  }

  checkResumeGame() {
    const openScreens = document.querySelectorAll('.modal-screen:not(.hidden)');
    if (openScreens.length === 0) {
      this.core.isPaused = false;
      window.TomAudio.setListening(true);
      this.rotatePromoIcon();
    }
  }

  bindSettings() {
    const kidToggleBtn = document.getElementById('toggle-kid-mode');
    const chkKidSync = document.getElementById('chk-kid-mode-sync');
    const chkViolence = document.getElementById('chk-violence');
    const chkListenLonger = document.getElementById('chk-listen-longer');
    const chkHd = document.getElementById('chk-hd-quality');

    const applyKidMode = (enabled) => {
      this.core.kidMode = enabled;
      chkKidSync.checked = enabled;
      kidToggleBtn.textContent = enabled ? 'ON' : 'OFF';
      kidToggleBtn.classList.toggle('on', enabled);
      kidToggleBtn.classList.toggle('off', !enabled);

      document.querySelectorAll('[data-kid-hide="true"]').forEach(el => {
        el.classList.toggle('hidden', enabled);
      });
    };

    kidToggleBtn.addEventListener('click', () => {
      applyKidMode(!this.core.kidMode);
    });

    chkKidSync.addEventListener('change', (e) => {
      applyKidMode(e.target.checked);
    });

    chkViolence.addEventListener('change', (e) => {
      this.core.violenceEnabled = e.target.checked;
    });

    chkListenLonger.addEventListener('change', (e) => {
      window.TomAudio.listenLonger = e.target.checked;
    });

    chkHd.addEventListener('change', (e) => {
      this.core.setQuality(e.target.checked);
    });
  }

  rotatePromoIcon() {
    this.currentPromoIndex = (this.currentPromoIndex + 1) % this.promoIcons.length;
    const item = this.promoIcons[this.currentPromoIndex];
    const encoded = encodeURIComponent(item.file);
    document.getElementById('img-promo-icon').src = `assets/promo/icons/${encoded}`;
  }

  renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    grid.innerHTML = '';
    this.promoIcons.forEach(item => {
      const card = document.createElement('div');
      card.className = 'catalog-item';
      const img = document.createElement('img');
      img.src = `assets/promo/icons/${encodeURIComponent(item.file)}`;
      img.alt = item.name;
      const span = document.createElement('span');
      span.textContent = item.name;
      card.append(img, span);
      grid.appendChild(card);
    });
  }

  bindAds() {
    document.getElementById('btn-ad-prev').addEventListener('click', () => {
      this.currentAdIndex = (this.currentAdIndex - 1 + this.adSlides.length) % this.adSlides.length;
      this.renderAdSlide(this.currentAdIndex);
    });

    document.getElementById('btn-ad-next').addEventListener('click', () => {
      this.currentAdIndex = (this.currentAdIndex + 1) % this.adSlides.length;
      this.renderAdSlide(this.currentAdIndex);
    });

    const btnAdCta = document.getElementById('btn-ad-cta');
    if (btnAdCta) {
      btnAdCta.addEventListener('click', () => {
        document.getElementById('modal-ads').classList.add('hidden');
        this.renderCatalog();
        document.getElementById('modal-catalog').classList.remove('hidden');
      });
    }

    const swipeArea = document.getElementById('ad-swipe-zone') || document.getElementById('ad-swipe-area');
    if (swipeArea) {
      let touchStartX = 0;
      swipeArea.addEventListener('pointerdown', (e) => {
        touchStartX = e.clientX;
      });
      swipeArea.addEventListener('pointerup', (e) => {
        const dx = e.clientX - touchStartX;
        if (Math.abs(dx) > 45) {
          if (dx < 0) {
            this.currentAdIndex = (this.currentAdIndex + 1) % this.adSlides.length;
          } else {
            this.currentAdIndex = (this.currentAdIndex - 1 + this.adSlides.length) % this.adSlides.length;
          }
          this.renderAdSlide(this.currentAdIndex);
        }
      });
    }
  }

  renderAdSlide(index) {
    const counter = document.getElementById('ad-counter');
    counter.textContent = `${index + 1} / ${this.adSlides.length}`;

    const canvas = document.getElementById('ad-crop-canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      const tmp = document.createElement('canvas');
      tmp.width = img.width;
      tmp.height = img.height;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(img, 0, 0);

      let top = 0;
      let bottom = img.height - 1;
      try {
        const data = tctx.getImageData(0, 0, img.width, img.height).data;
        const isColoredRow = (y) => {
          let colored = 0;
          let samples = 0;
          const step = Math.max(1, Math.floor(img.width / 60));
          for (let x = 0; x < img.width; x += step) {
            const i = (y * img.width + x) * 4;
            if (data[i] > 18 || data[i + 1] > 18 || data[i + 2] > 18) colored++;
            samples++;
          }
          return (colored / samples) > 0.35;
        };
        while (top < img.height - 1 && !isColoredRow(top)) top++;
        while (bottom > top && !isColoredRow(bottom)) bottom--;
      } catch (e) {
        top = 0;
        bottom = img.height - 1;
      }

      const cropH = Math.max(10, bottom - top + 1);
      canvas.width = img.width;
      canvas.height = cropH;
      ctx.drawImage(img, 0, top, img.width, cropH, 0, 0, img.width, cropH);
    };
    img.src = this.adSlides[index];
  }

  async startVideoRecording() {
    await window.TomAudio.init();
    const canvasStream = this.canvas.captureStream(24);
    const audioTracks = window.TomAudio.mediaDest ? window.TomAudio.mediaDest.stream.getAudioTracks() : [];
    const combined = new MediaStream([...canvasStream.getTracks(), ...audioTracks]);

    this.recordedChunks = [];
    try {
      this.mediaRecorder = new MediaRecorder(combined, { mimeType: 'video/webm' });
    } catch (e) {
      this.mediaRecorder = new MediaRecorder(combined);
    }

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.recordedChunks.push(e.data);
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const durSec = Math.max(1, Math.round((performance.now() - this.recStartTime) / 1000));
      this.myVideos.unshift({
        title: `Talking Tom Запись #${this.myVideos.length + 1}`,
        author: 'Вы',
        views: 'Локальная запись',
        likes: '100%',
        dur: `0:${String(durSec).padStart(2, '0')}`,
        url
      });
    };

    this.mediaRecorder.start();
    this.isRecordingVideo = true;
    this.recStartTime = performance.now();

    const timerEl = document.getElementById('rec-timer');
    const timeText = document.getElementById('rec-time-text');
    timerEl.classList.remove('hidden');

    this.recTimerInterval = setInterval(() => {
      const sec = Math.floor((performance.now() - this.recStartTime) / 1000);
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      timeText.textContent = `${m}:${s}`;
      if (sec >= 45) this.stopVideoRecording();
    }, 500);

    let frame = 1;
    const imgRec = document.getElementById('img-rec');
    this.recAnimInterval = setInterval(() => {
      imgRec.src = `ui/RecButton${frame}@2x.png`;
      frame = frame === 3 ? 1 : frame + 1;
    }, 300);
  }

  stopVideoRecording() {
    if (!this.isRecordingVideo) return;
    this.isRecordingVideo = false;
    clearInterval(this.recTimerInterval);
    clearInterval(this.recAnimInterval);

    document.getElementById('rec-timer').classList.add('hidden');
    document.getElementById('img-rec').src = 'ui/RecButton0@2x.png';

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
  }

  bindGallery() {
    document.querySelectorAll('.g-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.g-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.renderGallery(tab.dataset.tab);
      });
    });
  }

  renderGallery(tab) {
    const list = document.getElementById('gallery-list');
    list.innerHTML = '';

    let items = [];
    if (tab === 'mine') {
      items = this.myVideos;
    } else if (tab === 'new') {
      items = [...this.myVideos, ...this.featuredVideos.filter(v => v.isNew)];
    } else {
      items = this.featuredVideos;
    }

    if (items.length === 0) {
      list.innerHTML = '<p style="text-align:center;color:#888;padding:30px;">Пока нет записанных видео. Нажмите на красную камеру, чтобы записать Тома!</p>';
      return;
    }

    items.forEach(v => {
      const row = document.createElement('div');
      row.className = 'video-item';
      row.innerHTML = `
        <div class="video-thumb">▶</div>
        <div class="video-meta">
          <h4>${v.title}</h4>
          <p>👍 ${v.likes} • ${v.author} • ${v.views} (${v.dur})</p>
        </div>
      `;
      if (v.url) {
        row.style.cursor = 'pointer';
        row.addEventListener('click', () => {
          const a = document.createElement('a');
          a.href = v.url;
          a.download = `${v.title}.webm`;
          a.click();
        });
      }
      list.appendChild(row);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.TomUI = new TomUIController();
});

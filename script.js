(function() {
  const PAW_IMAGES = [
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796469101/2026-12-05_190907.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796468971/2026-12-05_190627.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796468970/2026-12-05_190347.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796530073/2026-12-06_120529.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796530074/2026-12-06_120614.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796530076/2026-12-06_120513.webp'
  ];

  const GHOST_PAW_IMAGE = 'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796531551/2026-12-06_123141.webp';

  const GOOD_FOODS = [
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528327/2026-11-13_000717.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529137/2026-12-06_114927.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529138/2026-12-06_115008.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529138/2026-12-06_114650.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529166/2026-12-06_114643.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529169/2026-12-06_114755.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529171/2026-12-06_114913.webp'
  ];

  const BAD_FOODS = [
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528577/%E7%89%9B%E6%B2%B9%E6%9E%9C.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528574/%E5%A4%8F%E5%A8%81%E5%A4%B7%E6%9E%9C.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528433/lemon1.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528662/%E6%A8%B1%E6%A1%83.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796528576/%E8%91%A1%E8%90%84.webp',
    'https://res.cloudinary.com/a1ze9m0d/image/upload/v1796529714/2026-12-06_120059.webp'
  ];

  // 音频系统
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  let bgmInterval = null;
  let isAudioUnlocked = false;

  function initAudio() {
    if (!actx) actx = new AudioContext();
    if (actx.state === 'suspended') actx.resume();
    isAudioUnlocked = true;
  }

  document.body.addEventListener('pointerdown', () => {
    if (!isAudioUnlocked) initAudio();
  }, { once: true });

  function playTone(freq, type, duration, vol=0.1) {
    if (!isAudioUnlocked || !actx) return;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, actx.currentTime);
    gain.gain.setValueAtTime(vol, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, actx.currentTime + duration);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    osc.stop(actx.currentTime + duration);
  }

  function playEatGood() {
    playTone(880, 'sine', 0.1, 0.2);
    setTimeout(() => playTone(1320, 'sine', 0.15, 0.2), 80);
  }

  function playEatBad() {
    playTone(150, 'sawtooth', 0.2, 0.2);
    setTimeout(() => playTone(100, 'sawtooth', 0.3, 0.2), 150);
  }

  function playDie() {
    playTone(300, 'square', 0.4, 0.15);
    setTimeout(() => playTone(200, 'square', 0.6, 0.15), 300);
  }

  function playRevive() {
    playTone(523.25, 'triangle', 0.1, 0.2);
    setTimeout(() => playTone(659.25, 'triangle', 0.1, 0.2), 100);
    setTimeout(() => playTone(783.99, 'triangle', 0.2, 0.2), 200);
    setTimeout(() => playTone(1046.50, 'triangle', 0.4, 0.2), 300);
  }

  function startBgm() {
    if (!isAudioUnlocked || !actx) return;
    if (bgmInterval) clearInterval(bgmInterval);
    let noteIndex = 0;
    const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63];
    bgmInterval = setInterval(() => {
      if (actx.state === 'running') {
        playTone(notes[noteIndex], 'sine', 0.15, 0.03);
        noteIndex = (noteIndex + 1) % notes.length;
      }
    }, 300);
  }

  function stopBgm() {
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
  }

  const canvas = document.getElementById('outputCanvas');
  const ctx = canvas.getContext('2d');
  const fullscreenWrapper = document.getElementById('fullscreenWrapper');
  const interactiveLayer = document.getElementById('interactiveLayer');
  
  const startBtn = document.getElementById('startBtn');
  const switchBtn = document.getElementById('switchBtn');
  const statusDiv = document.getElementById('status');
  const pawPreviewImg = document.getElementById('pawPreview');
  const imageCounterSpan = document.getElementById('imageCounter');
  
  const healthBarFill = document.getElementById('healthBarFill');
  const gameoverOverlay = document.getElementById('gameoverOverlay');
  const reviveBtn = document.getElementById('reviveBtn');
  const reviveProgressFill = document.getElementById('reviveProgressFill');

  const dimOverlay = document.createElement('div');
  dimOverlay.className = 'dim-overlay';
  fullscreenWrapper.appendChild(dimOverlay);

  let hands = null;
  let isRunning = false;
  let videoElement = null;
  let stream = null;
  let currentImageIndex = 0;
  let latestResults = null;

  let hearts = 5;
  const MAX_HEARTS = 5;
  let isGameOver = false; 
  let lastHearts = 5; 

  // === 手势防抖 ===
  let fistFrameCount = 0;
  let lastSwitchTime = 0;

  let reviveHoldStart = null;
  const REVIVE_DURATION = 3000;

  let foods = [];
  const FOOD_SPAWN_INTERVAL = 1800;
  let lastFoodSpawn = 0;

  // === 记录上一帧的手部坐标用于平滑 ===
  let lastPawX = 50;
  let lastPawY = 50;

  const pawElements = []; 
  const ghostPawElements = []; 

  let loadingInterval = null;
  let dotCount = 0;

  function startLoadingAnim() {
    if (loadingInterval) return;
    loadingInterval = setInterval(() => {
      if (isRunning) {
        clearInterval(loadingInterval);
        loadingInterval = null;
        return;
      }
      dotCount = (dotCount + 1) % 4;
      drawPlaceholder();
    }, 500);
  }

  function drawPlaceholder() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const dots = '.'.repeat(dotCount);
    ctx.fillText(dots, canvas.width / 2, canvas.height / 2);
  }

  function updateHealthBar() {
    if (hearts === lastHearts) return; 
    lastHearts = hearts;

    const percent = (hearts / MAX_HEARTS) * 100;
    healthBarFill.style.width = `${percent}%`;

    if (hearts <= 2 && hearts > 0) {
      healthBarFill.classList.add('low-health');
    } else {
      healthBarFill.classList.remove('low-health');
    }

    if (hearts <= 0) {
      healthBarFill.classList.add('empty');
      if (!isGameOver) {
        isGameOver = true;
        gameoverOverlay.classList.add('show');
        playDie();
        stopBgm();
      }
    } else {
      healthBarFill.classList.remove('empty');
    }

    let targetOpacity = 0;
    if (hearts <= 0) {
      targetOpacity = 0.95; 
    } else {
      const brightnessFactor = Math.max(0.2, hearts / MAX_HEARTS);
      targetOpacity = (1 - brightnessFactor) * 0.85;
    }
    dimOverlay.style.opacity = targetOpacity;
  }

  function updatePreview() {
    pawPreviewImg.src = isGameOver ? GHOST_PAW_IMAGE : PAW_IMAGES[currentImageIndex];
    imageCounterSpan.textContent = isGameOver ? '幽灵爪' : `${currentImageIndex + 1} / ${PAW_IMAGES.length}`;
  }

  function switchPawImage() {
    if (!isRunning || isGameOver) return;
    
    // 避免 1 秒内连续切换
    const now = Date.now();
    if (now - lastSwitchTime < 1000) return;
    lastSwitchTime = now;

    currentImageIndex = (currentImageIndex + 1) % PAW_IMAGES.length;
    updatePreview();
    pawElements.forEach(el => el.src = PAW_IMAGES[currentImageIndex]);
    statusDiv.textContent = `🐾 样式 ${currentImageIndex + 1}`;
    setTimeout(() => {
      if (isRunning && !isGameOver) statusDiv.textContent = '识别中...';
    }, 1200);
  }

  function revive() {
    hearts = MAX_HEARTS;
    lastHearts = -1; 
    isGameOver = false;
    reviveHoldStart = null;
    reviveProgressFill.style.width = '0%';
    reviveBtn.classList.remove('hover');
    fistFrameCount = 0; // 重置握拳计数

    ghostPawElements.forEach(el => el.remove());
    ghostPawElements.length = 0;
    
    pawElements.forEach(el => el.remove());
    pawElements.length = 0;

    foods.forEach(f => f.el.remove());
    foods = [];
    lastFoodSpawn = performance.now();
    
    dimOverlay.style.opacity = '0';
    gameoverOverlay.classList.remove('show');
    
    updateHealthBar();
    updatePreview(); 
    
    playRevive();
    startBgm();

    statusDiv.textContent = '复活成功';
    setTimeout(() => {
      if (isRunning && !isGameOver) statusDiv.textContent = '识别中...';
    }, 1000);
  }

  function spawnFood() {
    if (isGameOver) return;
    
    let x, y;
    let validPosition = false;
    let attempts = 0;

    while (!validPosition && attempts < 10) {
      x = 15 + Math.random() * 70;
      y = 15 + Math.random() * 70;
      validPosition = true;

      for (const food of foods) {
        const dx = x - food.x;
        const dy = y - food.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 20) {
          validPosition = false;
          break;
        }
      }
      attempts++;
    }

    if (!validPosition) return;

    const isGood = Math.random() < 0.6;
    const imgArray = isGood ? GOOD_FOODS : BAD_FOODS;
    const imgUrl = imgArray[Math.floor(Math.random() * imgArray.length)];

    const el = document.createElement('img');
    el.src = imgUrl;
    el.className = 'food-element';
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    
    interactiveLayer.appendChild(el);
    foods.push({ el, x, y, isGood });
  }

  function checkCollisions() {
    if (isGameOver) return;
    
    for (let i = foods.length - 1; i >= 0; i--) {
      const food = foods[i];
      for (const paw of pawElements) {
        if (paw.style.display === 'none') continue;
        
        // 用平滑后的坐标进行碰撞
        const pawX = parseFloat(paw.style.left || 0);
        const pawY = parseFloat(paw.style.top || 0);
        
        const dx = pawX - food.x;
        const dy = pawY - food.y;
        
        // 严格判定：必须离得很近（10% 屏幕距离）
        if (Math.sqrt(dx * dx + dy * dy) < 10) { 
          if (food.isGood) {
            if (hearts < MAX_HEARTS) hearts++;
            playEatGood();
          } else {
            hearts--;
            if (hearts < 0) hearts = 0;
            playEatBad();
          }
          updateHealthBar();
          food.el.remove();
          foods.splice(i, 1);
          break;
        }
      }
    }
  }

  // === 核心修复：更严格的握拳判定 ===
  function checkIfFist(landmarks) {
    // 计算手指弯曲度：指尖到手腕的距离 vs 指根到手腕的距离
    const wrist = landmarks[0];
    
    // 索引: 食指(8,5), 中指(12,9), 无名指(16,13), 小指(20,17)
    const pairs = [[8, 5], [12, 9], [16, 13], [20, 17]];
    let bentCount = 0;
    
    for (const [tip, mcp] of pairs) {
      const tipDist = Math.sqrt(
        Math.pow(landmarks[tip].x - wrist.x, 2) + 
        Math.pow(landmarks[tip].y - wrist.y, 2)
      );
      const mcpDist = Math.sqrt(
        Math.pow(landmarks[mcp].x - wrist.x, 2) + 
        Math.pow(landmarks[mcp].y - wrist.y, 2)
      );
      
      // 只有指尖比指根更靠近手腕（弯曲）才算数，且 Y 轴也符合
      if (tipDist < mcpDist * 0.95 && landmarks[tip].y > landmarks[mcp].y) {
        bentCount++;
      }
    }
    
    // 大拇指也要收起来
    const thumbTipDist = Math.sqrt(
      Math.pow(landmarks[4].x - wrist.x, 2) + 
      Math.pow(landmarks[4].y - wrist.y, 2)
    );
    const thumbMcpDist = Math.sqrt(
      Math.pow(landmarks[2].x - wrist.x, 2) + 
      Math.pow(landmarks[2].y - wrist.y, 2)
    );
    if (thumbTipDist < thumbMcpDist * 1.1) {
      bentCount++;
    }

    // 必须至少有 4 个弯曲
    return bentCount >= 4;
  }

  function onResults(results) {
    latestResults = results;
  }

  function renderFrame() {
    if (!videoElement || videoElement.readyState < 2) {
      drawPlaceholder();
      return;
    }

    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;
    if (canvas.width !== vw || canvas.height !== vh) {
      canvas.width = vw;
      canvas.height = vh;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(videoElement, -canvas.width, 0, canvas.width, canvas.height);
    ctx.restore();

    let handCount = 0;
    let isHoveringRevive = false;
    
    if (latestResults && latestResults.multiHandLandmarks) {
      handCount = latestResults.multiHandLandmarks.length;
      
      latestResults.multiHandLandmarks.forEach((landmarks, index) => {
        const palmPoints = [0, 5, 9, 13, 17];
        let sumX = 0, sumY = 0;
        for (let idx of palmPoints) {
          sumX += landmarks[idx].x;
          sumY += landmarks[idx].y;
        }
        let targetPalmX = (1 - (sumX / palmPoints.length)) * 100;
        let targetPalmY = (sumY / palmPoints.length) * 100;

        // === 核心修复：坐标平滑（防止瞬移导致误吃食物） ===
        if (index === 0) {
          // 简单的一阶低通滤波：新坐标 = 旧坐标 * 0.7 + 目标坐标 * 0.3
          lastPawX = lastPawX * 0.7 + targetPalmX * 0.3;
          lastPawY = lastPawY * 0.7 + targetPalmY * 0.3;
          targetPalmX = lastPawX;
          targetPalmY = lastPawY;
        }

        const leftPercent = targetPalmX;
        const topPercent = targetPalmY;

        if (isGameOver) {
          if (!ghostPawElements[index]) {
            const ghostImg = document.createElement('img');
            ghostImg.className = 'ghost-paw';
            ghostImg.src = GHOST_PAW_IMAGE;
            fullscreenWrapper.appendChild(ghostImg);
            ghostPawElements[index] = ghostImg;
          }
          const ghostEl = ghostPawElements[index];
          ghostEl.style.display = 'block';
          ghostEl.style.left = `${leftPercent}%`;
          ghostEl.style.top = `${topPercent}%`;

          if (pawElements[index]) pawElements[index].style.display = 'none';

          const rect = reviveBtn.getBoundingClientRect();
          const btnLeft = (rect.left / window.innerWidth) * 100;
          const btnRight = (rect.right / window.innerWidth) * 100;
          const btnTop = (rect.top / window.innerHeight) * 100;
          const btnBottom = (rect.bottom / window.innerHeight) * 100;
          
          if (leftPercent > btnLeft - 10 && leftPercent < btnRight + 10 && 
              topPercent > btnTop - 10 && topPercent < btnBottom + 10) {
            isHoveringRevive = true;
          }

        } else {
          if (!pawElements[index]) {
            const pawImg = document.createElement('img');
            pawImg.className = 'paw-element';
            pawImg.src = PAW_IMAGES[currentImageIndex];
            interactiveLayer.appendChild(pawImg);
            pawElements[index] = pawImg;
          }
          const pawEl = pawElements[index];
          pawEl.style.display = 'block';
          pawEl.style.left = `${leftPercent}%`;
          pawEl.style.top = `${topPercent}%`;
          pawEl.src = PAW_IMAGES[currentImageIndex];

          if (ghostPawElements[index]) ghostPawElements[index].style.display = 'none';

          // === 核心修复：连续帧统计握拳 ===
          if (checkIfFist(landmarks)) {
            fistFrameCount++;
            // 按 30 帧每秒算，连续 45 帧（约 1.5 秒）才触发
            if (fistFrameCount > 45) {
              switchPawImage();
              fistFrameCount = 0; // 切换后清零
            }
          } else {
            // 只要有一帧不是握拳，就减少计数
            fistFrameCount = Math.max(0, fistFrameCount - 2);
          }
        }
      });
    }

    for (let i = handCount; i < pawElements.length; i++) {
      if (pawElements[i]) pawElements[i].style.display = 'none';
    }
    for (let i = handCount; i < ghostPawElements.length; i++) {
      if (ghostPawElements[i]) ghostPawElements[i].style.display = 'none';
    }
    
    if (handCount === 0) {
      fistFrameCount = Math.max(0, fistFrameCount - 2);
    }

    if (isGameOver) {
      if (isHoveringRevive) {
        reviveBtn.classList.add('hover');
        if (!reviveHoldStart) {
          reviveHoldStart = performance.now();
          if (isAudioUnlocked && actx) {
            playTone(440, 'triangle', 2.8, 0.05);
          }
        } else {
          const elapsed = performance.now() - reviveHoldStart;
          const progress = Math.min((elapsed / REVIVE_DURATION) * 100, 100);
          reviveProgressFill.style.width = `${progress}%`;
          
          if (elapsed >= REVIVE_DURATION) {
            revive();
          }
        }
      } else {
        reviveBtn.classList.remove('hover');
        reviveHoldStart = null;
        reviveProgressFill.style.width = '0%';
      }
    }

    const now = performance.now();
    if (!isGameOver && now - lastFoodSpawn > FOOD_SPAWN_INTERVAL && foods.length < 8) {
      lastFoodSpawn = now;
      spawnFood(); 
    }

    checkCollisions();
  }

  let renderLoopId = null;
  let sendLoopId = null;

  function loop() {
    if (!isRunning) {
      renderLoopId = null;
      return;
    }
    renderFrame();
    renderLoopId = requestAnimationFrame(loop);
  }

  let lastSend = 0;
  const SEND_INTERVAL = 1000 / 30;

  async function sendFrame() {
    if (!isRunning) {
      sendLoopId = null;
      return;
    }
    
    const now = performance.now();
    if (now - lastSend > SEND_INTERVAL && videoElement && videoElement.readyState >= 2 && hands) {
      lastSend = now;
      try {
        await hands.send({ image: videoElement });
      } catch(e) {}
    }
    
    if (isRunning) {
      sendLoopId = requestAnimationFrame(sendFrame);
    }
  }

  async function startCamera() {
    if (isRunning) return;

    try {
      startLoadingAnim();
      initAudio();

      videoElement = document.createElement('video');
      videoElement.playsInline = true;
      videoElement.muted = true;
      videoElement.autoplay = true;
      videoElement.style.display = 'none';
      document.body.appendChild(videoElement);

      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });
      videoElement.srcObject = stream;
      await videoElement.play();

      await new Promise((resolve) => {
        if (videoElement.readyState >= 2) resolve();
        else videoElement.onloadedmetadata = () => resolve();
      });

      if (!hands) {
        hands = new Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`
        });
        hands.setOptions({
          selfieMode: false,
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        hands.onResults(onResults);
      }

      isRunning = true;
      startBtn.disabled = true;
      switchBtn.disabled = false;
      statusDiv.textContent = '识别中...';
      startBtn.textContent = '📷';

      hearts = MAX_HEARTS;
      lastHearts = MAX_HEARTS;
      isGameOver = false;
      fistFrameCount = 0;
      lastFoodSpawn = performance.now();
      updateHealthBar();
      gameoverOverlay.classList.remove('show');

      startBgm();

      if (renderLoopId) cancelAnimationFrame(renderLoopId);
      loop();

      if (sendLoopId) cancelAnimationFrame(sendLoopId);
      lastSend = 0;
      sendFrame();

    } catch (error) {
      console.error('启动失败:', error);
      statusDiv.textContent = '无法访问';
      startBtn.disabled = false;
      isRunning = false;
      if (videoElement) {
        videoElement.remove();
        videoElement = null;
      }
    }
  }

  function stopCamera() {
    isRunning = false;
    stopBgm();

    if (renderLoopId) {
      cancelAnimationFrame(renderLoopId);
      renderLoopId = null;
    }
    if (sendLoopId) {
      cancelAnimationFrame(sendLoopId);
      sendLoopId = null;
    }
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (videoElement) {
      videoElement.remove();
      videoElement = null;
    }

    pawElements.forEach(el => el.remove());
    pawElements.length = 0;
    ghostPawElements.forEach(el => el.remove());
    ghostPawElements.length = 0;
    foods.forEach(f => f.el.remove());
    foods = [];

    startBtn.disabled = false;
    startBtn.textContent = '📷';
    switchBtn.disabled = true;
    statusDiv.textContent = 'preparing...';
    drawPlaceholder();
    hearts = MAX_HEARTS;
    lastHearts = MAX_HEARTS;
    isGameOver = false;
    latestResults = null;
    fistFrameCount = 0;
    updateHealthBar();
    updatePreview();
    gameoverOverlay.classList.remove('show');
  }

  window.addEventListener('load', () => {
    startCamera().catch(err => console.error(err));
  });

  startBtn.addEventListener('click', () => {
    if (isRunning) stopCamera();
    else startCamera();
  });

  switchBtn.addEventListener('click', switchPawImage);

  startLoadingAnim();
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  drawPlaceholder();
  updatePreview();
  updateHealthBar();
  
  window.addEventListener('beforeunload', () => {
    if (isRunning) stopCamera();
  });
})();
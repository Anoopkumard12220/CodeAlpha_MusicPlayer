const fallbackTracks = [
  {
    title: "Chill Lofi Beat",
    artist: "Lofi Coder",
    cover: "https://picsum.photos/seed/lofi11/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: null
  },
  {
    title: "Ambient Flow",
    artist: "Wavecraft",
    cover: "https://picsum.photos/seed/ambient22/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: null
  },
  {
    title: "Night Drive",
    artist: "Synthwave Collective",
    cover: "https://picsum.photos/seed/night33/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: null
  },
  {
    title: "Rainy Window",
    artist: "Ambient Keys",
    cover: "https://picsum.photos/seed/rain44/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    duration: null
  },
  {
    title: "Coffee & Code",
    artist: "Lofi Coder",
    cover: "https://picsum.photos/seed/coffee55/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    duration: null
  },
  {
    title: "Midnight Drift",
    artist: "Sleepwave",
    cover: "https://picsum.photos/seed/mid66/300/300",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    duration: null
  }
];

const audio = new Audio();
audio.crossOrigin = "anonymous";

let tracks = [];
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let isMuted = false;
let toastTimer = null;

// AudioContext for visualizer
let audioCtx = null;
let analyser = null;
let sourceNode = null;
let animFrameId = null;
let ctxConnected = false;

const els = {
  playBtn: document.getElementById("playBtn"),
  playIcon: document.getElementById("playIcon"),
  pauseIcon: document.getElementById("pauseIcon"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  repeatBtn: document.getElementById("repeatBtn"),
  muteBtn: document.getElementById("muteBtn"),
  volIcon: document.getElementById("volIcon"),
  volMuteIcon: document.getElementById("volMuteIcon"),
  volSlider: document.getElementById("volSlider"),
  waveformTrack: document.getElementById("waveformTrack"),
  waveformFill: document.getElementById("waveformFill"),
  waveformThumb: document.getElementById("waveformThumb"),
  currentTime: document.getElementById("currentTime"),
  totalDuration: document.getElementById("totalDuration"),
  songTitle: document.getElementById("songTitle"),
  songArtist: document.getElementById("songArtist"),
  vinylDisc: document.getElementById("vinylDisc"),
  vinylArt: document.getElementById("vinyl-art"),
  stageBlur: document.getElementById("stageBlur"),
  playlist: document.getElementById("playlist"),
  trackCount: document.getElementById("trackCount"),
  visualizer: document.getElementById("visualizer"),
  toast: document.getElementById("toast"),
  stageGenre: document.getElementById("stageGenre")
};

function fmt(s) {
  if (!s || isNaN(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2400);
}

function loadTrack(index) {
  const t = tracks[index];
  if (!t) return;

  audio.src = t.src;
  els.vinylArt.src = t.cover;
  els.stageBlur.style.backgroundImage = `url(${t.cover})`;
  els.songTitle.textContent = t.title;
  els.songArtist.textContent = t.artist;
  els.waveformFill.style.width = "0%";
  els.waveformThumb.style.left = "0%";
  els.currentTime.textContent = "0:00";
  els.totalDuration.textContent = t.duration ? fmt(t.duration) : "0:00";
  els.stageGenre.textContent = "Now Playing";

  highlightActive(index);
}

function highlightActive(index) {
  document.querySelectorAll(".playlist-item").forEach((el, i) => {
    el.classList.toggle("active", i === index);
    el.classList.remove("paused");
  });
  if (!isPlaying) {
    const activeEl = document.querySelectorAll(".playlist-item")[index];
    if (activeEl) activeEl.classList.add("paused");
  }
}

function setPlayingState(playing) {
  isPlaying = playing;
  els.playIcon.style.display = playing ? "none" : "block";
  els.pauseIcon.style.display = playing ? "block" : "none";

  if (playing) {
    els.vinylDisc.classList.add("spinning");
    startVisualizer();
  } else {
    els.vinylDisc.classList.remove("spinning");
    stopVisualizer();
  }

  const activeItem = document.querySelectorAll(".playlist-item")[currentIndex];
  if (activeItem) {
    activeItem.classList.toggle("paused", !playing);
  }
}

function playTrack() {
  setupAudioContext();
  audio.play().catch(() => {});
  setPlayingState(true);
}

function pauseTrack() {
  audio.pause();
  setPlayingState(false);
}

function playAtIndex(index) {
  currentIndex = index;
  loadTrack(index);
  playTrack();
  showToast(`▶ ${tracks[index].title}`);
}

function nextTrack() {
  if (isShuffle) {
    let rand;
    do { rand = Math.floor(Math.random() * tracks.length); } while (rand === currentIndex && tracks.length > 1);
    currentIndex = rand;
  } else {
    currentIndex = (currentIndex + 1) % tracks.length;
  }
  playAtIndex(currentIndex);
}

function prevTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
  playAtIndex(currentIndex);
}

els.playBtn.addEventListener("click", () => {
  if (isPlaying) pauseTrack();
  else playTrack();
});

els.nextBtn.addEventListener("click", nextTrack);
els.prevBtn.addEventListener("click", prevTrack);

els.shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  els.shuffleBtn.classList.toggle("active", isShuffle);
  showToast(isShuffle ? "Shuffle on" : "Shuffle off");
});

els.repeatBtn.addEventListener("click", () => {
  isRepeat = !isRepeat;
  els.repeatBtn.classList.toggle("active", isRepeat);
  audio.loop = isRepeat;
  showToast(isRepeat ? "Repeat on" : "Repeat off");
});

els.muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  audio.muted = isMuted;
  els.volIcon.style.display = isMuted ? "none" : "block";
  els.volMuteIcon.style.display = isMuted ? "block" : "none";
});

els.volSlider.addEventListener("input", () => {
  audio.volume = els.volSlider.value;
  if (isMuted && audio.volume > 0) {
    isMuted = false;
    audio.muted = false;
    els.volIcon.style.display = "block";
    els.volMuteIcon.style.display = "none";
  }
});

audio.volume = 0.8;

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  els.waveformFill.style.width = `${pct}%`;
  els.waveformThumb.style.left = `${pct}%`;
  els.currentTime.textContent = fmt(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  els.totalDuration.textContent = fmt(audio.duration);
});

audio.addEventListener("ended", () => {
  if (!isRepeat) nextTrack();
});

els.waveformTrack.addEventListener("click", (e) => {
  const rect = els.waveformTrack.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (audio.duration) audio.currentTime = pct * audio.duration;
});

// drag seeking on progress bar
let isDragging = false;
els.waveformTrack.addEventListener("mousedown", () => isDragging = true);
document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  const rect = els.waveformTrack.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (audio.duration) audio.currentTime = pct * audio.duration;
});
document.addEventListener("mouseup", () => isDragging = false);

// keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.code === "Space") { e.preventDefault(); els.playBtn.click(); }
  if (e.code === "ArrowRight") nextTrack();
  if (e.code === "ArrowLeft") prevTrack();
  if (e.code === "KeyM") els.muteBtn.click();
});

// ── AudioContext Visualizer ──
function setupAudioContext() {
  if (ctxConnected) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    sourceNode = audioCtx.createMediaElementSource(audio);
    sourceNode.connect(analyser);
    analyser.connect(audioCtx.destination);
    ctxConnected = true;
  } catch (e) {
    // visualizer unavailable in this environment, no issue
  }
}

function startVisualizer() {
  if (!analyser) { drawIdleVisualizer(); return; }
  cancelAnimationFrame(animFrameId);
  drawVisualizer();
}

function stopVisualizer() {
  cancelAnimationFrame(animFrameId);
  drawIdleVisualizer();
}

function drawVisualizer() {
  const canvas = els.visualizer;
  const ctx = canvas.getContext("2d");
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight;
  const bufLen = analyser.frequencyBinCount;
  const data = new Uint8Array(bufLen);

  function draw() {
    animFrameId = requestAnimationFrame(draw);
    analyser.getByteFrequencyData(data);

    ctx.clearRect(0, 0, W, H);

    const bars = 48;
    const barW = W / bars;
    const gap = 2;

    for (let i = 0; i < bars; i++) {
      const val = data[Math.floor(i * bufLen / bars)] / 255;
      const barH = Math.max(3, val * H);
      const x = i * barW + gap / 2;

      const grad = ctx.createLinearGradient(0, H - barH, 0, H);
      grad.addColorStop(0, "rgba(192, 132, 252, 0.9)");
      grad.addColorStop(1, "rgba(244, 114, 182, 0.4)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, H - barH, barW - gap, barH, 2);
      ctx.fill();
    }
  }

  draw();
}

function drawIdleVisualizer() {
  const canvas = els.visualizer;
  const ctx = canvas.getContext("2d");
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight;
  const bars = 48;
  const barW = W / bars;
  const gap = 2;

  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < bars; i++) {
    const val = 0.04 + Math.sin(i * 0.4) * 0.04;
    const barH = Math.max(3, val * H);
    const x = i * barW + gap / 2;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.roundRect(x, H - barH, barW - gap, barH, 2);
    ctx.fill();
  }
}

function buildPlaylist() {
  els.playlist.innerHTML = "";
  els.trackCount.textContent = `${tracks.length} track${tracks.length !== 1 ? "s" : ""}`;

  tracks.forEach((track, i) => {
    const li = document.createElement("li");
    li.className = "playlist-item";

    li.innerHTML = `
      <div class="item-num">
        <span class="item-num-display">${i + 1}</span>
        <div class="item-bars">
          <div class="item-bar"></div>
          <div class="item-bar"></div>
          <div class="item-bar"></div>
        </div>
      </div>
      <img class="item-thumb" src="${track.cover}" alt="${track.title}" loading="lazy" />
      <div class="item-info">
        <div class="item-title">${track.title}</div>
        <div class="item-artist">${track.artist}</div>
      </div>
      <span class="item-duration">${track.duration ? fmt(track.duration) : "—"}</span>
    `;

    li.addEventListener("click", () => playAtIndex(i));
    els.playlist.appendChild(li);
  });
}

async function fetchFromAPI() {
  const res = await fetch("https://itunes.apple.com/search?term=lofi+chill+instrumental&media=music&limit=10&entity=song");
  if (!res.ok) throw new Error("api fail");
  const data = await res.json();
  if (!data.results?.length) throw new Error("empty");

  return data.results.map(item => ({
    title: item.trackName || "Unknown",
    artist: item.artistName || "Artist",
    cover: item.artworkUrl100?.replace("100x100", "300x300") || "",
    src: item.previewUrl || "",
    duration: item.trackTimeMillis ? item.trackTimeMillis / 1000 : null
  })).filter(t => t.src && t.cover);
}

async function init() {
  try {
    const api = await fetchFromAPI();
    tracks = api.length >= 3 ? api : fallbackTracks;
  } catch {
    tracks = fallbackTracks;
  }

  buildPlaylist();
  loadTrack(0);
  drawIdleVisualizer();
}

init();

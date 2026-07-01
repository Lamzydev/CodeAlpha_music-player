

const TRACKS = [
  {
    title:  "God's Plan",
    artist: "Drake",
    Image:  "./assets/drake.jpg",
    color:  "linear-gradient(135deg,#1a2e1a,#0d0d14)",
    src:    "./assets/God's Plan.mp3"
  },
  {
    title:  "Ye",
    artist: "Burna Boy",
    Image:  "./assets/burna.jpg",
    color:  "linear-gradient(135deg,#2e1a1a,#0d0d14)",
    src:    "./assets/Burna Boy - ye.mp3"
  },
  {
    title:  "Don't Care",
    artist: "Wizkid",
    Image:  "./assets/wizkid.jpg",
    color:  "linear-gradient(135deg,#2e261a,#0d0d14)",
    src:    "./assets/Wizkid-Don't Care.mp3"
  },
  {
    title:  "Davido - Shakabulizzy II Remix",
    artist: "Mavo Ft Davido",
    Image:  "./assets/davido.jpg",
    color:  "linear-gradient(135deg,#1a1a2e,#0d0d14)",
    src:    "./assets/Mavo-Ft-Davido-Shakabulizzy-II-Remix.mp3"
  },

];

// ── Elements ──────────────────────────────────────────────────────────────────
const audio      = document.getElementById("audio");
const pfill      = document.getElementById("progress-fill");
const pbar       = document.getElementById("progress-bar");
const curTime    = document.getElementById("current-time");
const durEl      = document.getElementById("duration");
const titleEl    = document.getElementById("song-title");
const artistEl   = document.getElementById("song-artist");
const artEmoji   = document.getElementById("art-emoji");
const artBg      = document.getElementById("art-bg");
const artWrap    = document.getElementById("art-wrap");
const trackBadge = document.getElementById("track-badge");
const likeBtn    = document.getElementById("like-btn");
const volSlider  = document.getElementById("volume-slider");
const volValue   = document.getElementById("vol-value");
const volIcon    = document.getElementById("vol-icon");
const playIcon   = document.getElementById("icon-play");
const pauseIcon  = document.getElementById("icon-pause");

// ── State 
let idx       = 0;
let playing   = false;
let shuffle   = false;
let repeat    = false;
let liked     = new Set();
let history   = [];


(function init() {
  buildPlaylist();
  loadTrack(0, false);
  audio.volume = 0.8;

  audio.addEventListener("timeupdate",     onTimeUpdate);
  audio.addEventListener("ended",          onEnded);
  audio.addEventListener("loadedmetadata", onMeta);
  audio.addEventListener("error",          () => console.warn("Audio load error"));
})();

// ── Loading a track
function loadTrack(i, autoplay) {
  idx = i;
  const t = TRACKS[i];

  audio.src         = t.src;
  titleEl.textContent  = t.title;
  artistEl.textContent = t.artist;
  document.getElementById("art-img").src = t.Image;
  artBg.style.background = t.color;
  trackBadge.textContent = `${i + 1} / ${TRACKS.length}`;
  pfill.style.width   = "0%";
  curTime.textContent = "0:00";
  durEl.textContent   = "0:00";

  
  likeBtn.textContent = liked.has(i) ? "♥" : "♡";
  likeBtn.className   = "like-btn" + (liked.has(i) ? " on" : "");

  updatePlaylistActive();

  if (autoplay) {
    audio.play()
      .then(() => setPlaying(true))
      .catch(e => { console.warn(e); setPlaying(false); });
  } else {
    setPlaying(false);
  }
}

// Play / Pause 
function togglePlay() {
  if (playing) {
    audio.pause();
    setPlaying(false);
  } else {
    audio.play()
      .then(() => setPlaying(true))
      .catch(e => console.warn(e));
  }
}

function setPlaying(v) {
  playing = v;
  playIcon.style.display  = v ? "none"  : "block";
  pauseIcon.style.display = v ? "block" : "none";
  artWrap.classList.toggle("playing", v);
}

// Next / Prev 
function nextTrack() {
  let next;
  if (shuffle) {
    do { next = Math.floor(Math.random() * TRACKS.length); }
    while (next === idx && TRACKS.length > 1);
    history.push(idx);
  } else {
    next = (idx + 1) % TRACKS.length;
  }
  loadTrack(next, playing);
}

function prevTrack() {

  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  if (shuffle && history.length) { loadTrack(history.pop(), playing); return; }
  loadTrack((idx - 1 + TRACKS.length) % TRACKS.length, playing);
}

function onEnded() {
  if (repeat) { audio.currentTime = 0; audio.play(); }
  else nextTrack();
}

//Progress 
function onTimeUpdate() {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  pfill.style.width   = pct + "%";
  curTime.textContent = fmt(audio.currentTime);
}

function onMeta() {
  durEl.textContent = fmt(audio.duration);

  const el = document.getElementById(`dur-${idx}`);
  if (el) el.textContent = fmt(audio.duration);
}

function seek(e) {
  const rect = pbar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (audio.duration) audio.currentTime = pct * audio.duration;
}

//Volume
function setVolume(v) {
  const vol  = v / 100;
  audio.volume = vol;
  volValue.textContent = v + "%";
  volIcon.textContent  = vol === 0 ? "🔇" : vol < 0.4 ? "🔈" : "🔊";
}

// Shuffle / Repeat 
function toggleShuffle() {
  shuffle = !shuffle;
  document.getElementById("btn-shuffle").classList.toggle("on", shuffle);
}
function toggleRepeat() {
  repeat = !repeat;
  document.getElementById("btn-repeat").classList.toggle("on", repeat);
}


function toggleLike() {
  liked.has(idx) ? liked.delete(idx) : liked.add(idx);
  likeBtn.textContent = liked.has(idx) ? "♥" : "♡";
  likeBtn.className   = "like-btn" + (liked.has(idx) ? " on" : "");
}

//playlist

function buildPlaylist() {
  document.getElementById("playlist").innerHTML = TRACKS.map((t, i) => `
    <div class="pl-row" id="pl-${i}" onclick="loadTrack(${i}, true)">
      <div class="eq"><span></span><span></span><span></span></div>
      <span class="pl-num">${i + 1}</span>
      <img src="${t.Image}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;" alt="${t.title}" />
      <div class="pl-info">
        <p class="pl-title">${t.title}</p>
        <p class="pl-artist">${t.artist}</p>
      </div>
      <span class="pl-dur" id="dur-${i}">—</span>
    </div>
  `).join("");
}

function updatePlaylistActive() {
  document.querySelectorAll(".pl-row").forEach((el, i) =>
    el.classList.toggle("active", i === idx));
}

function togglePlaylist() {
  const pl  = document.getElementById("playlist");
  const btn = document.querySelector(".pl-toggle");
  pl.classList.toggle("open");
  btn.innerHTML = pl.classList.contains("open")
    ? "▴ &nbsp;Playlist"
    : "▾ &nbsp;Playlist";
}


function fmt(s) {
  if (!s || isNaN(s)) return "0:00";
  const m   = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

document.addEventListener("keydown", e => {
  if (["INPUT","TEXTAREA"].includes(e.target.tagName)) return;
  if (e.code === "Space")       { e.preventDefault(); togglePlay(); }
  if (e.code === "ArrowRight")  nextTrack();
  if (e.code === "ArrowLeft")   prevTrack();
  if (e.code === "ArrowUp")     { volSlider.value = Math.min(100, +volSlider.value + 10); setVolume(volSlider.value); }
  if (e.code === "ArrowDown")   { volSlider.value = Math.max(0,   +volSlider.value - 10); setVolume(volSlider.value); }
});
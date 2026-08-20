const landing = document.querySelector('#landing');
const viewer = document.querySelector('#viewer');
const startButton = document.querySelector('#startButton');
const closeButton = document.querySelector('#closeButton');
const videos = [...document.querySelectorAll('video')];
const zoom = document.querySelector('#zoom');
const alignment = document.querySelector('#alignment');
const blur = document.querySelector('#blur');
const zoomOutput = document.querySelector('#zoomOutput');
const zoomReadout = document.querySelector('#zoomReadout');
const alignmentOutput = document.querySelector('#alignmentOutput');
const blurOutput = document.querySelector('#blurOutput');
const zoomHint = document.querySelector('#zoomHint');
const controls = document.querySelector('#controls');
const controlFab = document.querySelector('#controlFab');
const fullscreenButton = document.querySelector('#fullscreenButton');
const toast = document.querySelector('#toast');
let stream;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4600);
}
function paintRange(input) {
  const percent = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty('--fill', `${percent}%`);
}
function updateZoom() {
  const value = Number(zoom.value);
  const label = `${value.toFixed(1)}×`;
  document.documentElement.style.setProperty('--zoom', value);
  videos.forEach(video => video.style.setProperty('--zoom', value));
  zoomOutput.value = label;
  zoomReadout.textContent = label;
  paintRange(zoom);
  applyHardwareZoom(value);
}
async function applyHardwareZoom(value) {
  const track = stream?.getVideoTracks()[0];
  const capabilities = track?.getCapabilities?.();
  if (!capabilities?.zoom) return;
  if (value < capabilities.zoom.min || value > capabilities.zoom.max) {
    zoomHint.textContent = `Visual zoom active. Hardware camera range is ${capabilities.zoom.min.toFixed(1)}–${capabilities.zoom.max.toFixed(1)}×.`;
    return;
  }
  try {
    await track.applyConstraints({ advanced: [{ zoom: value }] });
    zoomHint.textContent = `Hardware zoom active · camera range ${capabilities.zoom.min.toFixed(1)}–${capabilities.zoom.max.toFixed(1)}×.`;
  } catch (_) { zoomHint.textContent = 'Digital crop zoom is active on this camera.'; }
}
function updateAlignment() {
  const value = Number(alignment.value);
  document.documentElement.style.setProperty('--lens-offset', `${value}px`);
  alignmentOutput.value = value === 0 ? 'Centered' : `${value > 0 ? '+' : ''}${value} px`;
  paintRange(alignment);
}
function updateBlur() {
  const value = Number(blur.value);
  videos.forEach(video => video.style.setProperty('--blur', `${value}px`));
  blurOutput.value = `${value} px`;
  paintRange(blur);
}
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    showToast('This browser does not support camera access. Open this page in Safari over HTTPS.');
    return;
  }
  startButton.disabled = true;
  startButton.textContent = 'Opening rear camera…';
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false
    });
    videos.forEach(video => { video.srcObject = stream; });
    await Promise.all(videos.map(video => video.play()));
    landing.classList.add('hidden');
    viewer.classList.remove('hidden');
    updateZoom(); updateAlignment(); updateBlur();
    const capabilities = stream.getVideoTracks()[0]?.getCapabilities?.();
    if (!capabilities?.zoom) zoomHint.textContent = 'Visual crop zoom active. iPhone Safari does not expose hardware zoom on every lens.';
  } catch (error) {
    const message = error.name === 'NotAllowedError'
      ? 'Camera permission was denied. Allow Safari camera access, then try again.'
      : 'Could not start the rear camera. This page must run over HTTPS (or localhost).';
    showToast(message);
    startButton.disabled = false;
    startButton.innerHTML = '<span class="camera-icon"></span>Start camera test';
  }
}
function stopCamera() {
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  videos.forEach(video => video.srcObject = null);
  viewer.classList.add('hidden'); landing.classList.remove('hidden');
  controls.classList.remove('is-open');
}

startButton.addEventListener('click', startCamera);
closeButton.addEventListener('click', stopCamera);
zoom.addEventListener('input', updateZoom);
alignment.addEventListener('input', updateAlignment);
blur.addEventListener('input', updateBlur);
function toggleControls(force) {
  const open = typeof force === 'boolean' ? force : !controls.classList.contains('is-open');
  controls.classList.toggle('is-open', open);
  controlFab.textContent = open ? '×' : '⚙';
  controlFab.setAttribute('aria-expanded', open);
  controlFab.setAttribute('aria-label', open ? 'Close test controls' : 'Open test controls');
}
controlFab.addEventListener('click', () => toggleControls());
fullscreenButton.addEventListener('click', async () => {
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); else await document.exitFullscreen?.(); }
  catch (_) { showToast('Fullscreen is managed by Safari on this device.'); }
});
window.addEventListener('pagehide', () => stream?.getTracks().forEach(track => track.stop()));
paintRange(zoom);
paintRange(alignment);
paintRange(blur);

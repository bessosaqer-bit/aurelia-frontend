<script setup>
import {
  Camera,
  Download,
  Move,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Upload,
  VideoOff,
} from 'lucide-vue-next';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import BrandLogo from '@/src/components/BrandLogo.vue';
import { useCartStore } from '@/src/stores/cart.js';
import { usePreferencesStore } from '@/src/stores/preferences.js';
import { useProductsStore } from '@/src/stores/products.js';
import { useToastStore } from '@/src/stores/toast.js';

const prefs = usePreferencesStore();
const cart = useCartStore();
const productsStore = useProductsStore();
const toast = useToastStore();

const isAr = computed(() => prefs.lang === 'ar');

const canvasRef = ref(null);
const videoRef = ref(null);
const sourceMode = ref('studio'); // 'studio' | 'photo' | 'camera'
const cameraActive = ref(false);
const cameraError = ref('');
const uploadedImage = ref(null);
const uploadedImageEl = ref(null);
const showGuides = ref(true);
const showBeforeAfter = ref(false);
const splitPercent = ref(50);

const selectedZone = ref('lips'); // 'lips' | 'blush' | 'eyes'
const studioSkinTone = ref('#E8C5A8');

const skinTones = computed(() => [
  { id: 'fair', hex: '#F3D8C3', label: isAr.value ? 'فاتحة' : 'Fair' },
  { id: 'light', hex: '#E8C5A8', label: isAr.value ? 'حنطية فاتحة' : 'Light Warm' },
  { id: 'medium', hex: '#D09F7A', label: isAr.value ? 'متوسطة' : 'Medium' },
  { id: 'tan', hex: '#B47C57', label: isAr.value ? 'سمراء' : 'Olive / Tan' },
  { id: 'deep', hex: '#7D4E35', label: isAr.value ? 'داكنة' : 'Deep' },
]);

const lipShades = computed(() => [
  { id: 'rosewood', name: isAr.value ? 'روزوود مخملي' : 'Velvet Rosewood', hex: '#9E424D', categoryMatch: 'الشفاه' },
  { id: 'burgundy', name: isAr.value ? 'عنابي أوريليا' : 'Aurélia Burgundy', hex: '#7A2E3A', categoryMatch: 'الشفاه' },
  { id: 'nude', name: isAr.value ? 'نيود دافئ' : 'Warm Nude', hex: '#B87B68', categoryMatch: 'الشفاه' },
  { id: 'coral', name: isAr.value ? 'مرجاني ناعم' : 'Soft Coral', hex: '#C86455', categoryMatch: 'الشفاه' },
  { id: 'berry', name: isAr.value ? 'توتي غني' : 'Rich Berry', hex: '#6B243E', categoryMatch: 'الشفاه' },
  { id: 'petal', name: isAr.value ? 'وردي بتلة' : 'Petal Pink', hex: '#C97B84', categoryMatch: 'الشفاه' },
]);

const blushShades = computed(() => [
  { id: 'peach', name: isAr.value ? 'خوخي طبيعي' : 'Natural Peach', hex: '#DD8F78', categoryMatch: 'مكياج الوجه' },
  { id: 'rose', name: isAr.value ? 'وردي دمشقي' : 'Damask Rose', hex: '#CC7380', categoryMatch: 'مكياج الوجه' },
  { id: 'terracotta', name: isAr.value ? 'تيراكوتا دافئ' : 'Warm Terracotta', hex: '#B96B59', categoryMatch: 'مكياج الوجه' },
  { id: 'mauve', name: isAr.value ? 'موف هادئ' : 'Soft Mauve', hex: '#B67B8E', categoryMatch: 'مكياج الوجه' },
]);

const eyeShades = computed(() => [
  { id: 'gold', name: isAr.value ? 'عنبر ذهبي' : 'Golden Amber', hex: '#B58952', categoryMatch: 'مكياج العيون' },
  { id: 'bronze', name: isAr.value ? 'برونزي دافئ' : 'Warm Bronze', hex: '#7E543A', categoryMatch: 'مكياج العيون' },
  { id: 'plum', name: isAr.value ? 'برقوقي ناعم' : 'Soft Plum', hex: '#6C4252', categoryMatch: 'مكياج العيون' },
  { id: 'espresso', name: isAr.value ? 'إسبريسو دخاني' : 'Smoky Espresso', hex: '#43322B', categoryMatch: 'مكياج العيون' },
]);

const lipState = ref({ enabled: true, color: '#7A2E3A', intensity: 0.62, finish: 'satin' });
const blushState = ref({ enabled: true, color: '#CC7380', intensity: 0.34 });
const eyeState = ref({ enabled: true, color: '#B58952', intensity: 0.42 });

// Normalized anchor positions (0..1) so users can align makeup cleanly on uploaded photos
const anchors = ref({
  lips: { x: 0.5, y: 0.665, scale: 1 },
  leftCheek: { x: 0.34, y: 0.56, scale: 1 },
  rightCheek: { x: 0.66, y: 0.56, scale: 1 },
  leftEye: { x: 0.38, y: 0.415, scale: 1 },
  rightEye: { x: 0.62, y: 0.415, scale: 1 },
});

const draggingAnchor = ref(null);
let cameraStream = null;
let rafId = null;

const finishOptions = computed(() => [
  { id: 'matte', label: isAr.value ? 'مخملي Matte' : 'Matte' },
  { id: 'satin', label: isAr.value ? 'ساتان Satin' : 'Satin' },
  { id: 'gloss', label: isAr.value ? 'لامع Gloss' : 'Gloss' },
]);

const currentShades = computed(() => {
  if (selectedZone.value === 'blush') return blushShades.value;
  if (selectedZone.value === 'eyes') return eyeShades.value;
  return lipShades.value;
});

const matchedProducts = computed(() => {
  const all = productsStore.products || [];
  const targetCat =
    selectedZone.value === 'blush'
      ? 'مكياج الوجه'
      : selectedZone.value === 'eyes'
        ? 'مكياج العيون'
        : 'الشفاه';
  const filtered = all.filter((p) => p.category === targetCat && Number(p.stock) > 0);
  return filtered.length ? filtered.slice(0, 4) : all.filter((p) => Number(p.stock) > 0).slice(0, 4);
});

function selectShade(hex) {
  if (selectedZone.value === 'blush') {
    blushState.value.enabled = true;
    blushState.value.color = hex;
  } else if (selectedZone.value === 'eyes') {
    eyeState.value.enabled = true;
    eyeState.value.color = hex;
  } else {
    lipState.value.enabled = true;
    lipState.value.color = hex;
  }
  renderCanvas();
}

function activeHex() {
  if (selectedZone.value === 'blush') return blushState.value.color;
  if (selectedZone.value === 'eyes') return eyeState.value.color;
  return lipState.value.color;
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 122;
  const g = parseInt(clean.substring(2, 4), 16) || 46;
  const b = parseInt(clean.substring(4, 6), 16) || 58;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawStudioFace(ctx, w, h) {
  // Soft editorial atelier background
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#F3F1ED');
  bgGrad.addColorStop(1, '#E6E1D9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative arch
  ctx.save();
  ctx.strokeStyle = 'rgba(156, 122, 76, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.44, w * 0.34, Math.PI, 0);
  ctx.lineTo(w * 0.84, h * 0.94);
  ctx.stroke();
  ctx.restore();

  // Shoulders & neck
  ctx.fillStyle = studioSkinTone.value;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.98, w * 0.31, h * 0.16, 0, Math.PI, 0);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(w * 0.425, h * 0.72, w * 0.15, h * 0.18, 22);
  ctx.fill();

  // Soft neck shadow
  ctx.fillStyle = 'rgba(24, 22, 21, 0.08)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.755, w * 0.08, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair halo behind head
  ctx.fillStyle = '#2B221E';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.43, w * 0.275, h * 0.335, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face oval
  const faceGrad = ctx.createRadialGradient(w * 0.45, h * 0.38, w * 0.04, w * 0.5, h * 0.47, w * 0.28);
  faceGrad.addColorStop(0, studioSkinTone.value);
  faceGrad.addColorStop(1, shadeColor(studioSkinTone.value, -12));
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.47, w * 0.215, h * 0.295, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair bangs framing top
  ctx.fillStyle = '#2B221E';
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h * 0.23, w * 0.16, h * 0.085, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.64, h * 0.23, w * 0.16, h * 0.085, 0.32, 0, Math.PI * 2);
  ctx.fill();

  // Brows
  ctx.strokeStyle = 'rgba(43, 34, 30, 0.78)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.325, h * 0.375);
  ctx.quadraticCurveTo(w * 0.385, h * 0.345, w * 0.445, h * 0.372);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.555, h * 0.372);
  ctx.quadraticCurveTo(w * 0.615, h * 0.345, w * 0.675, h * 0.375);
  ctx.stroke();

  // Eyes (sclera + iris)
  const drawEye = (cx, cy) => {
    ctx.fillStyle = '#FAF8F5';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.044, h * 0.017, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4A3324';
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.019, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181615';
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.009, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 3, cy - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Upper lash line
    ctx.strokeStyle = '#181615';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.046, cy + 1);
    ctx.quadraticCurveTo(cx, cy - h * 0.023, cx + w * 0.046, cy + 1);
    ctx.stroke();
  };
  drawEye(w * 0.38, h * 0.422);
  drawEye(w * 0.62, h * 0.422);

  // Subtle nose bridge & tip
  ctx.strokeStyle = 'rgba(24, 22, 21, 0.14)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w * 0.485, h * 0.45);
  ctx.quadraticCurveTo(w * 0.478, h * 0.56, w * 0.5, h * 0.578);
  ctx.quadraticCurveTo(w * 0.522, h * 0.56, w * 0.515, h * 0.45);
  ctx.stroke();

  // Natural base lips
  ctx.fillStyle = shadeColor('#C98D87', -4);
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.665);
  ctx.quadraticCurveTo(w * 0.465, h * 0.635, w * 0.5, h * 0.648);
  ctx.quadraticCurveTo(w * 0.535, h * 0.635, w * 0.58, h * 0.665);
  ctx.quadraticCurveTo(w * 0.5, h * 0.708, w * 0.42, h * 0.665);
  ctx.closePath();
  ctx.fill();
}

function shadeColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

function drawMakeupOverlays(ctx, w, h) {
  ctx.save();

  // 1. Blush (soft radial cheek glow)
  if (blushState.value.enabled) {
    const drawCheek = (pt) => {
      const cx = pt.x * w;
      const cy = pt.y * h;
      const r = w * 0.088 * pt.scale;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      grad.addColorStop(0, hexToRgba(blushState.value.color, blushState.value.intensity * 0.85));
      grad.addColorStop(0.55, hexToRgba(blushState.value.color, blushState.value.intensity * 0.35));
      grad.addColorStop(1, hexToRgba(blushState.value.color, 0));
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.15, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCheek(anchors.value.leftCheek);
    drawCheek(anchors.value.rightCheek);
  }

  // 2. Eyeshadow
  if (eyeState.value.enabled) {
    const drawShadow = (pt, flip) => {
      const cx = pt.x * w;
      const cy = pt.y * h;
      const rx = w * 0.056 * pt.scale;
      const ry = h * 0.025 * pt.scale;
      const grad = ctx.createRadialGradient(cx, cy - ry * 0.2, 2, cx, cy, rx * 1.2);
      grad.addColorStop(0, hexToRgba(eyeState.value.color, eyeState.value.intensity));
      grad.addColorStop(1, hexToRgba(eyeState.value.color, 0));
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx + flip * 3, cy - 5, rx * 1.2, ry * 1.3, flip * -0.08, 0, Math.PI * 2);
      ctx.fill();
    };
    drawShadow(anchors.value.leftEye, -1);
    drawShadow(anchors.value.rightEye, 1);
  }

  // 3. Lips with finish mode
  if (lipState.value.enabled) {
    const pt = anchors.value.lips;
    const cx = pt.x * w;
    const cy = pt.y * h;
    const lw = w * 0.082 * pt.scale;
    const lh = h * 0.032 * pt.scale;

    ctx.globalCompositeOperation = lipState.value.finish === 'matte' ? 'multiply' : 'source-over';
    const alpha = lipState.value.finish === 'gloss' ? lipState.value.intensity * 0.78 : lipState.value.intensity * 0.88;
    ctx.fillStyle = hexToRgba(lipState.value.color, alpha);

    ctx.beginPath();
    ctx.moveTo(cx - lw, cy);
    ctx.quadraticCurveTo(cx - lw * 0.45, cy - lh * 0.95, cx, cy - lh * 0.48);
    ctx.quadraticCurveTo(cx + lw * 0.45, cy - lh * 0.95, cx + lw, cy);
    ctx.quadraticCurveTo(cx, cy + lh * 1.35, cx - lw, cy);
    ctx.closePath();
    ctx.fill();

    // Subtle Cupid's bow definition & lip line
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = hexToRgba(lipState.value.color, Math.min(0.45, lipState.value.intensity * 0.45));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - lw * 0.92, cy + 0.5);
    ctx.quadraticCurveTo(cx, cy + lh * 0.14, cx + lw * 0.92, cy + 0.5);
    ctx.stroke();

    // Satin or Gloss specular highlight
    if (lipState.value.finish === 'gloss' || lipState.value.finish === 'satin') {
      const shineAlpha = lipState.value.finish === 'gloss' ? 0.42 : 0.18;
      ctx.fillStyle = `rgba(255,255,255,${shineAlpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy + lh * 0.38, lw * 0.44, lh * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawAnchorHandles(ctx, w, h) {
  if (!showGuides.value || sourceMode.value === 'studio') return;
  const entries = [
    { key: 'lips', color: '#7A2E3A' },
    { key: 'leftCheek', color: '#CC7380' },
    { key: 'rightCheek', color: '#CC7380' },
    { key: 'leftEye', color: '#9C7A4C' },
    { key: 'rightEye', color: '#9C7A4C' },
  ];
  ctx.save();
  for (const item of entries) {
    const pt = anchors.value[item.key];
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = item.color;
    ctx.stroke();
  }
  ctx.restore();
}

function renderBaseImage(ctx, w, h) {
  if (sourceMode.value === 'camera' && cameraActive.value && videoRef.value) {
    const video = videoRef.value;
    if (video.readyState >= 2) {
      const vr = video.videoWidth / video.videoHeight;
      const cr = w / h;
      let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight;
      if (vr > cr) {
        sw = video.videoHeight * cr;
        sx = (video.videoWidth - sw) / 2;
      } else {
        sh = video.videoWidth / cr;
        sy = (video.videoHeight - sh) / 2;
      }
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
      ctx.restore();
      return;
    }
  }
  if (sourceMode.value === 'photo' && uploadedImageEl.value) {
    const img = uploadedImageEl.value;
    const ir = img.width / img.height;
    const cr = w / h;
    let dw = w, dh = h, dx = 0, dy = 0;
    if (ir > cr) {
      dw = h * ir;
      dx = (w - dw) / 2;
    } else {
      dh = w / ir;
      dy = (h - dh) / 2;
    }
    ctx.fillStyle = '#F3F1ED';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
    return;
  }
  drawStudioFace(ctx, w, h);
}

function renderCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  renderBaseImage(ctx, w, h);

  if (showBeforeAfter.value) {
    const splitX = Math.round((splitPercent.value / 100) * w);
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();
    drawMakeupOverlays(ctx, w, h);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
    ctx.restore();
  } else {
    drawMakeupOverlays(ctx, w, h);
  }

  drawAnchorHandles(ctx, w, h);
}

function startCameraLoop() {
  const tick = () => {
    if (!cameraActive.value) return;
    renderCanvas();
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

async function startCamera() {
  cameraError.value = '';
  stopCamera();
  if (!navigator.mediaDevices?.getUserMedia) {
    cameraError.value = isAr.value
      ? 'المتصفح لا يدعم تشغيل الكاميرا مباشرة. يمكنك رفع صورة بدلاً من ذلك.'
      : 'Live camera is not supported in this browser. Please upload a photo instead.';
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 760 } },
      audio: false,
    });
    sourceMode.value = 'camera';
    cameraActive.value = true;
    if (videoRef.value) {
      videoRef.value.srcObject = cameraStream;
      await videoRef.value.play();
    }
    startCameraLoop();
  } catch {
    cameraError.value = isAr.value
      ? 'تعذّر الوصول للكاميرا. يرجى السماح بصلاحية الكاميرا أو استخدام خيار رفع الصورة.'
      : 'Camera access was denied. Please grant permission or upload a photo.';
    sourceMode.value = 'studio';
  }
}

function stopCamera() {
  cameraActive.value = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
}

function handlePhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    toast.show(isAr.value ? 'استخدمي صورة JPG أو PNG أو WebP.' : 'Use JPG, PNG, or WebP.', 'error');
    return;
  }
  if (file.size > 6 * 1024 * 1024) {
    toast.show(isAr.value ? 'الحد الأقصى لحجم الصورة 6 ميجابايت.' : 'Max image size is 6 MB.', 'error');
    return;
  }
  stopCamera();
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      uploadedImage.value = String(reader.result || '');
      uploadedImageEl.value = img;
      sourceMode.value = 'photo';
      showGuides.value = true;
      renderCanvas();
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

function useStudioModel() {
  stopCamera();
  sourceMode.value = 'studio';
  anchors.value = {
    lips: { x: 0.5, y: 0.665, scale: 1 },
    leftCheek: { x: 0.34, y: 0.56, scale: 1 },
    rightCheek: { x: 0.66, y: 0.56, scale: 1 },
    leftEye: { x: 0.38, y: 0.415, scale: 1 },
    rightEye: { x: 0.62, y: 0.415, scale: 1 },
  };
  renderCanvas();
}

function resetLook() {
  lipState.value = { enabled: true, color: '#7A2E3A', intensity: 0.62, finish: 'satin' };
  blushState.value = { enabled: true, color: '#CC7380', intensity: 0.34 };
  eyeState.value = { enabled: true, color: '#B58952', intensity: 0.42 };
  showBeforeAfter.value = false;
  renderCanvas();
}

function downloadSnapshot() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const prevGuides = showGuides.value;
  showGuides.value = false;
  renderCanvas();
  const link = document.createElement('a');
  link.download = 'aurelia-virtual-look.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  showGuides.value = prevGuides;
  renderCanvas();
  toast.show(isAr.value ? 'تم حفظ صورة الإطلالة.' : 'Look snapshot saved.');
}

function getCanvasPointer(event) {
  const canvas = canvasRef.value;
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
  };
}

function onPointerDown(event) {
  if (sourceMode.value === 'studio' || !showGuides.value) return;
  const pos = getCanvasPointer(event);
  if (!pos) return;
  let closest = null;
  let minDist = 0.06;
  for (const [key, pt] of Object.entries(anchors.value)) {
    const d = Math.hypot(pt.x - pos.x, pt.y - pos.y);
    if (d < minDist) {
      minDist = d;
      closest = key;
    }
  }
  if (closest) {
    draggingAnchor.value = closest;
  }
}

function onPointerMove(event) {
  if (!draggingAnchor.value) return;
  const pos = getCanvasPointer(event);
  if (!pos) return;
  anchors.value[draggingAnchor.value].x = Math.max(0.05, Math.min(0.95, pos.x));
  anchors.value[draggingAnchor.value].y = Math.max(0.05, Math.min(0.95, pos.y));
  renderCanvas();
}

function onPointerUp() {
  draggingAnchor.value = null;
}

function addToBag(product) {
  cart.addItem(product, 1);
  toast.show(isAr.value ? `تمت إضافة ${product.name} إلى الحقيبة.` : `${product.name} added to bag.`);
}

watch([studioSkinTone, lipState, blushState, eyeState, showGuides, showBeforeAfter, splitPercent], renderCanvas, {
  deep: true,
});

onMounted(() => {
  if (!productsStore.products.length) {
    productsStore.fetchProducts();
  }
  renderCanvas();
});

onUnmounted(() => {
  stopCamera();
});
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
    <!-- Top Header -->
    <div class="flex flex-col gap-4 border-b border-[rgba(24,22,21,0.09)] pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <div class="mb-2.5">
          <BrandLogo size="sm" :wordmark="prefs.t('brandName')" :submark="prefs.t('brandSub')" />
        </div>
        <p class="text-xs font-semibold text-[#7A2E3A]">
          {{ isAr ? 'استوديو التجربة المباشرة · معالجة داخل جهازك' : 'Live Studio · Processed Locally' }}
        </p>
        <h1 class="mt-1 text-3xl font-bold text-[#181615] sm:text-4xl">
          {{ isAr ? 'التجربة الافتراضية للمكياج' : 'Virtual Makeup Try-On' }}
        </h1>
        <p class="mt-2 max-w-2xl text-sm text-[#625D58]">
          {{
            isAr
              ? 'جرّبي درجات أحمر الشفاه، البلاشر، وظلال العيون فوراً على النموذج التفاعلي أو صورتك أو الكاميرا المباشرة.'
              : 'Preview lipstick, blush, and eyeshadow shades immediately on our studio model, your photo, or live camera.'
          }}
        </p>
      </div>

      <RouterLink
        to="/beauty-advisor"
        class="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#7A2E3A]/35 bg-white px-4 py-2 text-xs font-semibold text-[#7A2E3A] hover:bg-[#F3F1ED] whitespace-nowrap shrink-0"
      >
        <Sparkles class="h-3.5 w-3.5" aria-hidden="true" />
        <span>{{ isAr ? 'اسألي مستشار التجميل الفوري' : 'Ask Beauty Advisor' }}</span>
      </RouterLink>
    </div>

    <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Live Canvas Stage -->
      <section class="lg:col-span-7">
        <div class="overflow-hidden rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED]">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(24,22,21,0.08)] bg-white px-4 py-3">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                @click="useStudioModel"
                class="min-h-[34px] rounded-md px-3 text-xs font-semibold transition-colors"
                :class="sourceMode === 'studio' ? 'bg-[#181615] text-white' : 'bg-[#F3F1ED] text-[#181615] hover:bg-[#E8E4DD]'"
              >
                {{ isAr ? 'نموذج الاستوديو' : 'Studio Model' }}
              </button>

              <label class="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-[#F3F1ED] px-3 text-xs font-semibold text-[#181615] hover:bg-[#E8E4DD]">
                <Upload class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
                <span>{{ isAr ? 'رفع صورة' : 'Upload Photo' }}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="handlePhotoUpload" />
              </label>

              <button
                v-if="!cameraActive"
                type="button"
                @click="startCamera"
                class="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#F3F1ED] px-3 text-xs font-semibold text-[#181615] hover:bg-[#E8E4DD]"
              >
                <Camera class="h-3.5 w-3.5 text-[#7A2E3A]" aria-hidden="true" />
                <span>{{ isAr ? 'الكاميرا' : 'Camera' }}</span>
              </button>
              <button
                v-else
                type="button"
                @click="stopCamera(); sourceMode = 'studio'; renderCanvas()"
                class="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#7A2E3A] px-3 text-xs font-semibold text-white"
              >
                <VideoOff class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ isAr ? 'إيقاف الكاميرا' : 'Stop Camera' }}</span>
              </button>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="resetLook"
                :title="isAr ? 'إعادة ضبط' : 'Reset'"
                class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[rgba(24,22,21,0.12)] bg-[#FAF9F7] text-[#181615] hover:bg-[#F3F1ED]"
              >
                <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                @click="downloadSnapshot"
                class="inline-flex h-8 items-center gap-1 rounded-md border border-[rgba(24,22,21,0.12)] bg-[#FAF9F7] px-2.5 text-xs font-semibold text-[#181615] hover:bg-[#F3F1ED]"
              >
                <Download class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ isAr ? 'حفظ' : 'Save' }}</span>
              </button>
            </div>
          </div>

          <div class="relative mx-auto flex justify-center bg-[#EBE7E0]">
            <video ref="videoRef" playsinline muted class="hidden" />
            <canvas
              ref="canvasRef"
              width="520"
              height="620"
              @pointerdown="onPointerDown"
              @pointermove="onPointerMove"
              @pointerup="onPointerUp"
              @pointerleave="onPointerUp"
              class="block h-auto max-h-[560px] w-full max-w-[520px] touch-none select-none object-contain"
              :class="sourceMode !== 'studio' && showGuides ? 'cursor-move' : ''"
            />
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(24,22,21,0.08)] bg-white px-4 py-3 text-xs">
            <label class="inline-flex cursor-pointer items-center gap-2 font-medium text-[#181615]">
              <input v-model="showBeforeAfter" type="checkbox" class="accent-[#7A2E3A]" />
              <span>{{ isAr ? 'مقارنة قبل / بعد' : 'Before / After Split' }}</span>
            </label>

            <input
              v-if="showBeforeAfter"
              v-model.number="splitPercent"
              type="range"
              min="10"
              max="90"
              class="w-32 accent-[#7A2E3A]"
            />

            <label
              v-if="sourceMode !== 'studio'"
              class="inline-flex cursor-pointer items-center gap-1.5 text-[#625D58]"
            >
              <Move class="h-3.5 w-3.5 text-[#9C7A4C]" aria-hidden="true" />
              <input v-model="showGuides" type="checkbox" class="accent-[#7A2E3A]" />
              <span>{{ isAr ? 'إظهار نقاط الضبط' : 'Show Alignment Points' }}</span>
            </label>
          </div>
        </div>

        <p v-if="cameraError" class="mt-3 text-xs font-medium text-[#7A2E3A]">{{ cameraError }}</p>
        <p v-if="sourceMode !== 'studio'" class="mt-2 text-xs text-[#625D58]">
          {{
            isAr
              ? 'اسحبي النقاط البيضاء على الصورة لمحاذاة الشفاه والخدود والعينين بدقة. صورك لا تُرسل لأي خادم.'
              : 'Drag the white dots directly on the photo to align lips, cheeks, and eyes. Photos stay on your device.'
          }}
        </p>
      </section>

      <!-- Controls Panel -->
      <aside class="space-y-6 lg:col-span-5">
        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-white p-6">
          <!-- Studio Skin Tone Picker -->
          <div v-if="sourceMode === 'studio'" class="mb-6 border-b border-[rgba(24,22,21,0.08)] pb-5">
            <p class="text-xs font-bold text-[#181615]">
              {{ isAr ? 'درجة البشرة (لنموذج الاستوديو)' : 'Studio Skin Tone' }}
            </p>
            <div class="mt-2.5 flex flex-wrap gap-2.5">
              <button
                v-for="tone in skinTones"
                :key="tone.id"
                type="button"
                @click="studioSkinTone = tone.hex"
                :title="tone.label"
                class="h-8 w-8 rounded-full border-2 transition-transform hover:scale-105"
                :style="{ backgroundColor: tone.hex }"
                :class="studioSkinTone === tone.hex ? 'border-[#7A2E3A] ring-2 ring-[#7A2E3A]/25' : 'border-white shadow-xs'"
              />
            </div>
          </div>

          <!-- Zone Selector -->
          <div class="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F3F1ED] p-1">
            <button
              type="button"
              @click="selectedZone = 'lips'"
              class="min-h-[38px] rounded-lg text-xs font-semibold transition-colors"
              :class="selectedZone === 'lips' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              {{ isAr ? 'الشفاه' : 'Lips' }}
            </button>
            <button
              type="button"
              @click="selectedZone = 'blush'"
              class="min-h-[38px] rounded-lg text-xs font-semibold transition-colors"
              :class="selectedZone === 'blush' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              {{ isAr ? 'الخدود' : 'Blush' }}
            </button>
            <button
              type="button"
              @click="selectedZone = 'eyes'"
              class="min-h-[38px] rounded-lg text-xs font-semibold transition-colors"
              :class="selectedZone === 'eyes' ? 'bg-white text-[#181615] shadow-xs' : 'text-[#625D58] hover:text-[#181615]'"
            >
              {{ isAr ? 'العيون' : 'Eyes' }}
            </button>
          </div>

          <!-- Enable Toggle + Shade Grid -->
          <div class="mt-5">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold text-[#181615]">
                {{ isAr ? 'اختاري الدرجة اللونية' : 'Choose a Shade' }}
              </p>
              <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#625D58]">
                <input
                  v-if="selectedZone === 'lips'"
                  v-model="lipState.enabled"
                  type="checkbox"
                  class="accent-[#7A2E3A]"
                />
                <input
                  v-else-if="selectedZone === 'blush'"
                  v-model="blushState.enabled"
                  type="checkbox"
                  class="accent-[#7A2E3A]"
                />
                <input
                  v-else
                  v-model="eyeState.enabled"
                  type="checkbox"
                  class="accent-[#7A2E3A]"
                />
                <span>{{ isAr ? 'تفعيل' : 'Active' }}</span>
              </label>
            </div>

            <div class="mt-3 grid grid-cols-2 gap-2.5">
              <button
                v-for="shade in currentShades"
                :key="shade.id"
                type="button"
                @click="selectShade(shade.hex)"
                class="flex items-center gap-2.5 rounded-lg border p-2.5 text-start transition-colors"
                :class="
                  activeHex() === shade.hex
                    ? 'border-[#7A2E3A] bg-[#FAF9F7]'
                    : 'border-[rgba(24,22,21,0.12)] hover:border-[rgba(24,22,21,0.3)]'
                "
              >
                <span
                  class="h-6 w-6 shrink-0 rounded-full border border-black/10"
                  :style="{ backgroundColor: shade.hex }"
                />
                <span class="truncate text-xs font-medium text-[#181615]">{{ shade.name }}</span>
              </button>
            </div>
          </div>

          <!-- Intensity Slider -->
          <div class="mt-5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="inline-flex items-center gap-1.5 font-semibold text-[#181615]">
                <SlidersHorizontal class="h-3.5 w-3.5 text-[#9C7A4C]" aria-hidden="true" />
                <span>{{ isAr ? 'كثافة اللون' : 'Shade Intensity' }}</span>
              </span>
              <span class="font-mono-num text-[#625D58]">
                {{
                  Math.round(
                    (selectedZone === 'lips'
                      ? lipState.intensity
                      : selectedZone === 'blush'
                        ? blushState.intensity
                        : eyeState.intensity) * 100
                  )
                }}%
              </span>
            </div>
            <input
              v-if="selectedZone === 'lips'"
              v-model.number="lipState.intensity"
              type="range"
              min="0.15"
              max="0.95"
              step="0.02"
              class="w-full accent-[#7A2E3A]"
            />
            <input
              v-else-if="selectedZone === 'blush'"
              v-model.number="blushState.intensity"
              type="range"
              min="0.1"
              max="0.7"
              step="0.02"
              class="w-full accent-[#7A2E3A]"
            />
            <input
              v-else
              v-model.number="eyeState.intensity"
              type="range"
              min="0.12"
              max="0.78"
              step="0.02"
              class="w-full accent-[#7A2E3A]"
            />
          </div>

          <!-- Finish selector for lips -->
          <div v-if="selectedZone === 'lips'" class="mt-5">
            <p class="text-xs font-bold text-[#181615]">{{ isAr ? 'اللمسة النهائية' : 'Lip Finish' }}</p>
            <div class="mt-2 grid grid-cols-3 gap-2">
              <button
                v-for="fin in finishOptions"
                :key="fin.id"
                type="button"
                @click="lipState.finish = fin.id"
                class="min-h-[36px] rounded-lg border px-2 text-xs font-semibold transition-colors"
                :class="
                  lipState.finish === fin.id
                    ? 'border-[#181615] bg-[#181615] text-white'
                    : 'border-[rgba(24,22,21,0.14)] bg-[#FAF9F7] text-[#181615]'
                "
              >
                {{ fin.label }}
              </button>
            </div>
          </div>
        </div>

        <!-- Shop Matching Aurélia Products -->
        <div class="rounded-2xl border border-[rgba(24,22,21,0.09)] bg-[#F3F1ED] p-5">
          <p class="text-xs font-semibold text-[#7A2E3A]">
            {{ isAr ? 'مستحضرات مطابقة من أوريليا' : 'Matching Aurélia Products' }}
          </p>
          <ul class="mt-3 divide-y divide-[rgba(24,22,21,0.08)]">
            <li
              v-for="prod in matchedProducts"
              :key="prod.id"
              class="flex items-center justify-between gap-3 py-3"
            >
              <div class="flex min-w-0 items-center gap-3">
                <img
                  v-if="prod.imageUrl"
                  :src="prod.imageUrl"
                  :alt="prod.name"
                  referrerPolicy="no-referrer"
                  class="h-11 w-11 shrink-0 rounded-lg object-cover bg-white"
                />
                <div class="min-w-0">
                  <RouterLink :to="`/product/${prod.id}`" class="block truncate text-xs font-bold text-[#181615] hover:text-[#7A2E3A]">
                    {{ prod.name }}
                  </RouterLink>
                  <p class="font-mono-num text-xs text-[#625D58]">{{ prefs.formatPrice(prod.price) }}</p>
                </div>
              </div>
              <button
                type="button"
                @click="addToBag(prod)"
                class="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-[#181615] px-3 text-[11px] font-semibold text-white hover:bg-[#7A2E3A]"
              >
                <ShoppingBag class="h-3 w-3" aria-hidden="true" />
                <span>{{ prefs.t('addToBag') }}</span>
              </button>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </main>
</template>

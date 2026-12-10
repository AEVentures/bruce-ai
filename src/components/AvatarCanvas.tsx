import { useEffect, useRef } from 'react';
import type { TwinMood } from '../types';

interface AvatarCanvasProps {
  mood: TwinMood;
  imageSrc: string;
}

interface PointerState {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function AvatarCanvas({ mood, imageSrc }: AvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef<TwinMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return;

    const image = new Image();
    image.src = imageSrc;
    image.decoding = 'async';

    let frame = 0;
    let loaded = false;
    let width = 0;
    let height = 0;
    let nextBlinkAt = performance.now() + 1400;
    let blinkStartedAt = 0;
    const pointer: PointerState = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width * ratio));
      height = Math.max(1, Math.floor(rect.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = clamp((event.clientX - (rect.left + rect.width / 2)) / rect.width, -1, 1);
      pointer.ty = clamp((event.clientY - (rect.top + rect.height / 2)) / rect.height, -1, 1);
    };

    image.onload = () => {
      loaded = true;
    };

    const drawCover = (scaleBoost: number, dx: number, dy: number) => {
      const scale = Math.max(width / image.width, height / image.height) * scaleBoost;
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      context.drawImage(image, (width - drawWidth) / 2 + dx, (height - drawHeight) / 2 + dy, drawWidth, drawHeight);
    };

    const animateMouth = (energy: number, time: number) => {
      if (!loaded || energy < 0.015) return;

      const sx = image.width * 0.365;
      const sy = image.height * 0.455;
      const sw = image.width * 0.255;
      const sh = image.height * 0.105;
      const dx = width * 0.365;
      const dy = height * 0.455;
      const dw = width * 0.255;
      const dh = height * 0.105;
      const slices = 12;

      context.save();
      context.globalAlpha = 0.92;
      for (let index = 0; index < slices; index += 1) {
        const sliceSy = sy + (sh / slices) * index;
        const sliceHeight = sh / slices + 0.7;
        const centerWeight = 1 - Math.abs(index - slices / 2) / (slices / 2);
        const wave = Math.sin(time * 18 + index * 0.65) * 0.5 + Math.sin(time * 11.7) * 0.5;
        const yOffset = energy * centerWeight * wave * height * 0.007;
        const xOffset = Math.sin(time * 9 + index) * energy * width * 0.0016;
        context.drawImage(
          image,
          sx,
          sliceSy,
          sw,
          sliceHeight,
          dx + xOffset,
          dy + (dh / slices) * index + yOffset,
          dw,
          (dh / slices) * (1 + energy * centerWeight * 0.22)
        );
      }

      const mouthGlow = context.createRadialGradient(width * 0.5, height * 0.505, 2, width * 0.5, height * 0.505, width * 0.12);
      mouthGlow.addColorStop(0, `rgba(255, 222, 198, ${0.08 + energy * 0.12})`);
      mouthGlow.addColorStop(1, 'rgba(255, 222, 198, 0)');
      context.globalAlpha = 1;
      context.fillStyle = mouthGlow;
      context.fillRect(width * 0.35, height * 0.43, width * 0.3, height * 0.17);
      context.restore();
    };

    const drawEyeLife = (blink: number, time: number) => {
      const eyeY = height * 0.342;
      const leftX = width * 0.43;
      const rightX = width * 0.565;
      const eyeW = width * 0.052;
      const eyeH = height * 0.012;
      const glintX = pointer.x * width * 0.006;
      const glintY = pointer.y * height * 0.004;

      context.save();
      context.globalCompositeOperation = 'screen';
      context.fillStyle = `rgba(210, 244, 255, ${0.08 + (moodRef.current === 'listening' ? 0.04 : 0)})`;
      for (const x of [leftX, rightX]) {
        context.beginPath();
        context.ellipse(x + glintX, eyeY + glintY, eyeW * 0.42, eyeH * 0.62, -0.08, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();

      if (blink <= 0) return;
      context.save();
      context.fillStyle = `rgba(31, 25, 22, ${0.22 + blink * 0.46})`;
      for (const x of [leftX, rightX]) {
        context.beginPath();
        context.ellipse(x, eyeY, eyeW * (1 + blink * 0.18), eyeH * (0.34 + blink * 1.2), -0.08, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = `rgba(8, 14, 20, ${blink * 0.28})`;
      context.fillRect(width * 0.37, eyeY - eyeH * 0.8 + Math.sin(time) * 0.4, width * 0.26, eyeH * 1.15);
      context.restore();
    };

    const draw = (now: number) => {
      resize();
      const time = now / 1000;
      const currentMood = moodRef.current;
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;

      if (now >= nextBlinkAt) {
        blinkStartedAt = now;
        nextBlinkAt = now + 2400 + Math.random() * 3200;
      }
      const blinkElapsed = now - blinkStartedAt;
      const blink = blinkElapsed < 190 ? Math.sin((blinkElapsed / 190) * Math.PI) : 0;

      const speakingPulse =
        currentMood === 'speaking'
          ? clamp(0.42 + Math.sin(time * 13.5) * 0.2 + Math.sin(time * 21.2) * 0.16 + Math.random() * 0.08, 0, 1)
          : currentMood === 'thinking'
            ? 0.07 + Math.sin(time * 2.2) * 0.025
            : 0.018;
      const breath = Math.sin(time * 0.82) * height * 0.0025;
      const nod = currentMood === 'speaking' ? Math.sin(time * 3.2) * height * 0.002 : 0;
      const dx = pointer.x * width * 0.008;
      const dy = pointer.y * height * 0.006 + breath + nod;

      const bg = context.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#07111f');
      bg.addColorStop(0.52, '#0b2740');
      bg.addColorStop(1, '#102f4d');
      context.fillStyle = bg;
      context.fillRect(0, 0, width, height);

      const aura = context.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.42, width * 0.62);
      aura.addColorStop(0, `rgba(214, 174, 100, ${currentMood === 'speaking' ? 0.3 : 0.18})`);
      aura.addColorStop(0.46, 'rgba(42, 145, 194, 0.16)');
      aura.addColorStop(1, 'rgba(7, 17, 31, 0)');
      context.fillStyle = aura;
      context.fillRect(0, 0, width, height);

      if (loaded) {
        context.save();
        context.translate(width / 2 + dx, height / 2 + dy);
        context.rotate(pointer.x * 0.008 + Math.sin(time * 0.7) * 0.0025);
        context.translate(-width / 2, -height / 2);
        drawCover(1.035 + (currentMood === 'listening' ? 0.008 : 0), 0, 0);
        context.restore();

        context.save();
        context.translate(dx * 0.55, dy * 0.55);
        animateMouth(speakingPulse, time);
        drawEyeLife(blink, time);
        context.restore();
      } else {
        context.fillStyle = '#0b2740';
        context.fillRect(0, 0, width, height);
      }

      const vignette = context.createRadialGradient(width / 2, height * 0.46, width * 0.12, width / 2, height * 0.5, width * 0.82);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(0.72, 'rgba(0,0,0,0.08)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.58)');
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);

      const scan = context.createLinearGradient(0, 0, width, height);
      scan.addColorStop(0, 'rgba(255,255,255,0.09)');
      scan.addColorStop(0.34, 'rgba(255,255,255,0)');
      scan.addColorStop(1, 'rgba(255,255,255,0.05)');
      context.fillStyle = scan;
      context.fillRect(0, 0, width, height);

      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [imageSrc]);

  return <canvas ref={canvasRef} className="h-full w-full" aria-label="Animated photographic AI representation of Bruce Soscia" />;
}

/**
 * KATHI JUNCTION — VELOCITY-DRIVEN VOLUMETRIC CURSOR SMOKE ENGINE
 * Self-contained HTML5 Canvas 2D smoke simulation calibrated for dark charcoal (#1E1D1B).
 * Emits zero particles when stationary, interpolates fast flick paths into continuous
 * curling ribbons using spatial 2D curl turbulence and pre-rendered FBM noise sprites.
 */

const SMOKE_CONFIG = {
    baseOpacity: 0.082,
    maxParticles: 240,
    turbulenceStrength: 1.15,
    speedMultiplier: 1.0,
    smokeColor: "#F5F2EB"
};

class SmokeCursorEffect {
    /**
     * @param {HTMLCanvasElement|null} canvas
     * @param {Partial<typeof SMOKE_CONFIG>} userConfig
     */
    constructor(canvas, userConfig = {}) {
        this.canvas = canvas;
        if (!canvas) return;

        this.config = { ...SMOKE_CONFIG, ...userConfig };
        this.ctx = canvas.getContext("2d", { alpha: true });
        if (!this.ctx) return;

        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.dpr = 1;

        this.hasPointer = false;
        this.lastX = 0;
        this.lastY = 0;
        this.lastMoveTime = 0;
        this.slowAccumulator = 0;

        this.rafId = null;
        this.lastFrameTime = 0;
        this.noiseClock = 0;
        this.activeCount = 0;
        this.reduceMotion = typeof window.matchMedia === "function"
            && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Parse primary warm-white smoke RGB + cool charcoal-ash edge tint
        this.rgbPrimary = this.hexToRgb(this.config.smokeColor);
        this.rgbCoolAsh = { r: 214, g: 210, b: 204 };

        // Pre-allocate fixed particle pool for 60fps zero-GC runtime
        this.pool = Array.from({ length: this.config.maxParticles }, () => ({
            active: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            size: 32,
            growthRate: 28,
            rotation: 0,
            angularVel: 0,
            age: 0,
            maxLife: 1.2,
            peakAlpha: 0.08,
            spriteIdx: 0,
            buoyancy: -24,
            seedOffset: 0
        }));

        this.sprites = this.buildOrganicSmokeSprites(4, 168);

        this.handleResize = this.resize.bind(this);
        this.handlePointerMove = this.onPointerMove.bind(this);
        this.handlePointerDown = this.onPointerDown.bind(this);
        this.handlePointerReset = this.resetPointerAnchor.bind(this);
        this.handleVisibility = this.onVisibilityChange.bind(this);
        this.loop = this.renderFrame.bind(this);

        this.resize();
        this.bindEvents();
    }

    /**
     * Converts hex color string into RGB components cleanly.
     */
    hexToRgb(hex) {
        const clean = String(hex || "#F5F2EB").replace("#", "").trim();
        const full = clean.length === 3
            ? clean.split("").map((c) => c + c).join("")
            : clean.padEnd(6, "F").slice(0, 6);
        const intVal = parseInt(full, 16);
        if (Number.isNaN(intVal)) return { r: 245, g: 242, b: 235 };
        return {
            r: (intVal >> 16) & 255,
            g: (intVal >> 8) & 255,
            b: intVal & 255
        };
    }

    /**
     * Deterministic 2D hash + bilinear value noise for smooth organic curls and sprite masking.
     */
    hash2D(ix, iy, seed = 0) {
        let n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
        return n - Math.floor(n);
    }

    valueNoise2D(x, y, seed = 0) {
        const ix = Math.floor(x);
        const iy = Math.floor(y);
        const fx = x - ix;
        const fy = y - iy;

        // Quintic smoothstep interpolation prevents grid artifacts
        const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
        const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

        const a = this.hash2D(ix, iy, seed);
        const b = this.hash2D(ix + 1, iy, seed);
        const c = this.hash2D(ix, iy + 1, seed);
        const d = this.hash2D(ix + 1, iy + 1, seed);

        return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    }

    fbm2D(x, y, seed = 0) {
        let value = 0;
        let amplitude = 0.52;
        let frequency = 1.0;
        for (let i = 0; i < 3; i++) {
            value += amplitude * this.valueNoise2D(x * frequency, y * frequency, seed + i * 19.3);
            frequency *= 2.04;
            amplitude *= 0.48;
        }
        return value;
    }

    /**
     * Pre-renders offscreen organic cloud-puff / filamentous FBM noise sprites so wisps
     * never appear as uniform circular blobs.
     */
    buildOrganicSmokeSprites(count = 4, size = 168) {
        const list = [];
        const half = size * 0.5;

        for (let variant = 0; variant < count; variant++) {
            const off = document.createElement("canvas");
            off.width = size;
            off.height = size;
            const octx = off.getContext("2d");
            const img = octx.createImageData(size, size);
            const data = img.data;
            const seed = 11.7 + variant * 37.9;
            const angleShift = variant * 1.45;

            for (let py = 0; py < size; py++) {
                for (let px = 0; px < size; px++) {
                    const nx = (px - half) / half;
                    const ny = (py - half) / half;

                    // Subtle asymmetric squash & angular lobe distortion avoids hard circles
                    const cosA = Math.cos(angleShift);
                    const sinA = Math.sin(angleShift);
                    const rx = nx * cosA - ny * sinA;
                    const ry = (nx * sinA + ny * cosA) * 1.18;

                    const radialDist = Math.hypot(rx, ry);
                    if (radialDist >= 0.98) continue;

                    const warp = (this.fbm2D(rx * 2.25 + 4.1, ry * 2.25 + 4.1, seed) - 0.5) * 0.44;
                    const d = Math.max(0, radialDist + warp * 0.36);
                    if (d >= 0.98) continue;

                    // Smooth volumetric envelope tapering cleanly to zero well inside canvas bounds
                    const radialFade = Math.pow(Math.max(0, 1 - d / 0.96), 2.35);
                    const filamentNoise = this.fbm2D(rx * 3.1 + 8.4, ry * 3.1 + 8.4, seed + 51.2);
                    const filamentFactor = 0.45 + filamentNoise * 0.85;

                    const alpha = Math.max(0, Math.min(1, radialFade * filamentFactor));
                    const idx = (py * size + px) * 4;

                    // Subtle warm core transitioning to cool ash filaments near outer edge
                    const tintMix = Math.min(1, d * 1.15);
                    data[idx] = Math.round(this.rgbPrimary.r * (1 - tintMix * 0.35) + this.rgbCoolAsh.r * (tintMix * 0.35));
                    data[idx + 1] = Math.round(this.rgbPrimary.g * (1 - tintMix * 0.35) + this.rgbCoolAsh.g * (tintMix * 0.35));
                    data[idx + 2] = Math.round(this.rgbPrimary.b * (1 - tintMix * 0.35) + this.rgbCoolAsh.b * (tintMix * 0.35));
                    data[idx + 3] = Math.round(alpha * 255);
                }
            }

            octx.putImageData(img, 0, 0);
            list.push(off);
        }

        return list;
    }

    /**
     * Divergence-free 2D curl vector from FBM gradient for authentic rolling smoke eddies.
     */
    sampleCurl(x, y, t) {
        const scale = 0.0048;
        const eps = 0.015;
        const nx = x * scale + t * 0.06;
        const ny = y * scale - t * 0.04;

        const nUp = this.fbm2D(nx, ny + eps, 9.1);
        const nDown = this.fbm2D(nx, ny - eps, 9.1);
        const nRight = this.fbm2D(nx + eps, ny, 9.1);
        const nLeft = this.fbm2D(nx - eps, ny, 9.1);

        const dndy = (nUp - nDown) / (2 * eps);
        const dndx = (nRight - nLeft) / (2 * eps);

        return {
            cx: dndy,
            cy: -dndx
        };
    }

    resize() {
        if (!this.canvas || !this.ctx) return;
        this.width = Math.max(320, window.innerWidth);
        this.height = Math.max(320, window.innerHeight);
        this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        this.canvas.width = Math.round(this.width * this.dpr);
        this.canvas.height = Math.round(this.height * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    bindEvents() {
        window.addEventListener("resize", this.handleResize, { passive: true });
        window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
        window.addEventListener("pointerdown", this.handlePointerDown, { passive: true });
        document.addEventListener("pointerleave", this.handlePointerReset, { passive: true });
        window.addEventListener("pointercancel", this.handlePointerReset, { passive: true });
        window.addEventListener("blur", this.handlePointerReset, { passive: true });
        document.addEventListener("visibilitychange", this.handleVisibility);

        if (typeof window.matchMedia === "function") {
            const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
            mq.addEventListener?.("change", (e) => {
                this.reduceMotion = e.matches;
                if (this.reduceMotion) {
                    this.clearAllParticles();
                }
            });
        }
    }

    onPointerDown(event) {
        if (event.pointerType === "touch" && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
            this.lastX = event.clientX;
            this.lastY = event.clientY;
            this.lastMoveTime = performance.now();
            this.hasPointer = true;
        }
    }

    resetPointerAnchor() {
        this.hasPointer = false;
    }

    clearAllParticles() {
        for (let i = 0; i < this.pool.length; i++) {
            this.pool[i].active = false;
        }
        this.activeCount = 0;
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.width, this.height);
        }
        this.stopLoop();
    }

    onVisibilityChange() {
        if (document.hidden) {
            this.stopLoop();
            this.resetPointerAnchor();
        } else if (this.activeCount > 0 && !this.reduceMotion) {
            this.ensureLoopRunning();
        }
    }

    onPointerMove(event) {
        if (this.reduceMotion || document.hidden) return;
        const x = event.clientX;
        const y = event.clientY;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        const now = performance.now();

        if (!this.hasPointer) {
            this.lastX = x;
            this.lastY = y;
            this.lastMoveTime = now;
            this.hasPointer = true;
            return;
        }

        const dx = x - this.lastX;
        const dy = y - this.lastY;
        const speed = Math.hypot(dx, dy);

        // Rule: Emit ZERO new particles when cursor is stationary
        if (speed === 0 || speed < 0.35) {
            this.lastMoveTime = now;
            return;
        }

        // Guard against synthetic jump deltas (e.g. tab switch back)
        const cappedSpeed = Math.min(speed, 160);
        const scaledSpeed = cappedSpeed * this.config.speedMultiplier;

        // Normalize 0..1 intensity factor from gentle drift (~2px) to crisp flick (~75px+)
        const velocityNorm = Math.min(1, scaledSpeed / 58);

        // Interpolate smoothly along cursor path so fast flicks form continuous ribbons
        let spawnCount = 0;
        if (scaledSpeed < 4.5) {
            this.slowAccumulator += scaledSpeed;
            if (this.slowAccumulator >= 5.2) {
                spawnCount = 1;
                this.slowAccumulator = 0;
            }
        } else {
            this.slowAccumulator = 0;
            const stepSpacing = Math.max(4.5, 9.5 - velocityNorm * 4.5);
            spawnCount = Math.min(18, Math.max(1, Math.round(scaledSpeed / stepSpacing)));
        }

        const dtMove = Math.max(8, Math.min(48, now - this.lastMoveTime));
        const velX = (dx / dtMove) * 1000;
        const velY = (dy / dtMove) * 1000;

        for (let i = 0; i < spawnCount; i++) {
            const t = spawnCount === 1 ? 1 : (i + Math.random() * 0.35) / spawnCount;
            const px = this.lastX + dx * t;
            const py = this.lastY + dy * t;
            this.spawnParticle(px, py, velX, velY, velocityNorm);
        }

        this.lastX = x;
        this.lastY = y;
        this.lastMoveTime = now;

        if (spawnCount > 0) {
            this.ensureLoopRunning();
        }
    }

    /**
     * Claims an inactive slot from the fixed pool (or recycles the oldest if full).
     */
    acquireSlot() {
        let oldestIdx = 0;
        let oldestRatio = -1;

        for (let i = 0; i < this.pool.length; i++) {
            const p = this.pool[i];
            if (!p.active) return p;
            const ratio = p.age / p.maxLife;
            if (ratio > oldestRatio) {
                oldestRatio = ratio;
                oldestIdx = i;
            }
        }
        return this.pool[oldestIdx];
    }

    spawnParticle(x, y, cursorVx, cursorVy, velocityNorm) {
        const p = this.acquireSlot();
        if (!p.active) {
            p.active = true;
            this.activeCount++;
        }

        const swirlAngle = Math.random() * Math.PI * 2;
        const swirlSpread = (1.5 + velocityNorm * 10.5) * this.config.turbulenceStrength;

        p.x = x + Math.cos(swirlAngle) * (Math.random() * (2 + velocityNorm * 5));
        p.y = y + Math.sin(swirlAngle) * (Math.random() * (2 + velocityNorm * 5));

        // Inherit subtle fraction of directional cursor momentum + eddy burst + thermal lift
        const momentumCarry = 0.055 + velocityNorm * 0.085;
        p.vx = Math.max(-240, Math.min(240, cursorVx * momentumCarry)) + Math.cos(swirlAngle) * swirlSpread * 2.2;
        p.vy = Math.max(-240, Math.min(240, cursorVy * momentumCarry)) + Math.sin(swirlAngle) * swirlSpread * 2.2 - (10 + velocityNorm * 14);

        // Size & expansion scale cleanly from delicate slow wisps to billowing fast trails
        p.size = 24 + velocityNorm * 34 + Math.random() * 14;
        p.growthRate = 26 + velocityNorm * 54 + Math.random() * 16;

        p.rotation = Math.random() * Math.PI * 2;
        p.angularVel = (Math.random() - 0.5) * (0.55 + velocityNorm * 1.1);

        p.age = 0;
        p.maxLife = 0.92 + velocityNorm * 0.72 + Math.random() * 0.25;

        // Low-alpha wispy range (e.g. ~0.04 slow -> ~0.105 fast) so 'screen' stacks softly
        const minAlpha = Math.max(0.032, this.config.baseOpacity * 0.48);
        const maxAlpha = Math.min(0.12, this.config.baseOpacity * 1.28);
        p.peakAlpha = minAlpha + (maxAlpha - minAlpha) * velocityNorm;

        p.buoyancy = -(14 + Math.random() * 16 + velocityNorm * 10);
        p.seedOffset = Math.random() * 120;
        p.spriteIdx = Math.floor(Math.random() * this.sprites.length);
    }

    ensureLoopRunning() {
        if (this.rafId !== null || document.hidden || this.reduceMotion) return;
        this.lastFrameTime = performance.now();
        this.rafId = requestAnimationFrame(this.loop);
    }

    stopLoop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    renderFrame(now) {
        if (document.hidden || this.reduceMotion) {
            this.rafId = null;
            return;
        }

        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
        this.lastFrameTime = now;
        this.noiseClock += dt;

        this.ctx.clearRect(0, 0, this.width, this.height);

        let alive = 0;
        const prevComposite = this.ctx.globalCompositeOperation;
        this.ctx.globalCompositeOperation = "screen";

        const turbAmp = 42 * this.config.turbulenceStrength;

        for (let i = 0; i < this.pool.length; i++) {
            const p = this.pool[i];
            if (!p.active) continue;

            p.age += dt;
            if (p.age >= p.maxLife) {
                p.active = false;
                continue;
            }

            alive++;
            const lifeProgress = p.age / p.maxLife;

            // Curl turbulence drifts each wisp organically into sinuous curls
            const curl = this.sampleCurl(p.x + p.seedOffset, p.y - p.seedOffset, this.noiseClock);
            p.vx += curl.cx * turbAmp * dt;
            p.vy += (curl.cy * turbAmp + p.buoyancy) * dt;

            // Air drag gradually slows inertial cursor drift so wisps float gently upward
            const drag = Math.exp(-2.35 * dt);
            p.vx *= drag;
            p.vy *= drag;

            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Gradual volumetric expansion & rotation as plume diffuses
            p.size += p.growthRate * (1 - lifeProgress * 0.42) * dt;
            p.rotation += p.angularVel * dt;

            // Quick soft attack (first 12% of life) followed by smooth exponential dissipation to 0
            const fadeIn = Math.min(1, lifeProgress / 0.12);
            const fadeOut = Math.pow(1 - lifeProgress, 1.85);
            const alpha = p.peakAlpha * fadeIn * fadeOut;

            if (alpha <= 0.002) continue;

            const sprite = this.sprites[p.spriteIdx];
            const halfSize = p.size * 0.5;

            this.ctx.globalAlpha = alpha;
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.drawImage(sprite, -halfSize, -halfSize, p.size, p.size);
            this.ctx.restore();
        }

        this.ctx.globalAlpha = 1;
        this.ctx.globalCompositeOperation = prevComposite;
        this.activeCount = alive;

        if (alive > 0) {
            this.rafId = requestAnimationFrame(this.loop);
        } else {
            this.rafId = null;
        }
    }
}

(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const initCursorSmoke = () => {
        const canvas = document.getElementById("cursor-smoke-canvas");
        if (!canvas || window.kjfCursorSmoke) return;
        window.kjfCursorSmoke = new SmokeCursorEffect(canvas, SMOKE_CONFIG);
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initCursorSmoke, { once: true });
    } else {
        initCursorSmoke();
    }
})();

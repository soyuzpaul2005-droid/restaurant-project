/**
 * KATHI JUNCTION — GPU-ACCELERATED WEBGL 2D NAVIER-STOKES CURSOR SMOKE
 * Solves incompressible 2D fluid dynamics on the GPU (advection, curl/vorticity confinement,
 * divergence, Jacobi pressure projection, and gradient subtraction) for real-time 60fps
 * swirling smoke wakes and vortexes on dark charcoal (#1E1D1B).
 * Automatically sleeps after dye dissipation and honors reduced-motion preferences.
 */

const SMOKE_CONFIG = {
    simResolution: 128,
    dyeResolution: 512,
    densityDissipation: 1.65,
    velocityDissipation: 0.72,
    pressure: 0.78,
    pressureIterations: 16,
    curl: 28,
    splatRadius: 0.0021,
    splatForce: 5400,
    idleSleepMs: 4600,
    warmColor: [0.9608, 0.9490, 0.9216], // #F5F2EB warm cream-white highlight
    ashColor: [0.8392, 0.8118, 0.7804],  // #D6CFC7 wispy grey midtone
    dyeIntensity: 0.24
};

class SmokeCursorEffect {
    /**
     * @param {HTMLCanvasElement|null} canvas
     * @param {Partial<typeof SMOKE_CONFIG>} userConfig
     */
    constructor(canvas, userConfig = {}) {
        this.canvas = canvas;
        if (!canvas || typeof window === "undefined") return;

        this.config = { ...SMOKE_CONFIG, ...userConfig };
        this.reduceMotion = typeof window.matchMedia === "function"
            && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (this.reduceMotion) return;

        const webgl = this.initWebGLContext(canvas);
        if (!webgl || !webgl.gl) return;

        this.gl = webgl.gl;
        this.ext = webgl.ext;
        this.isWebGL2 = webgl.isWebGL2;

        this.width = 0;
        this.height = 0;
        this.rafId = null;
        this.lastFrameTime = 0;
        this.lastMoveTime = 0;
        this.hasPointer = false;
        this.lastX = 0;
        this.lastY = 0;
        this.splatCount = 0;
        this.destroyed = false;

        this.onPointerMove = this.onPointerMove.bind(this);
        this.onResize = this.onResize.bind(this);
        this.onVisibilityChange = this.onVisibilityChange.bind(this);
        this.loop = this.loop.bind(this);

        this.initQuadBuffer();
        this.initPrograms();
        this.resizeCanvas();
        this.initFramebuffers();
        this.bindEvents();
    }

    initWebGLContext(canvas) {
        const params = {
            alpha: true,
            depth: false,
            stencil: false,
            antialias: false,
            preserveDrawingBuffer: false,
            powerPreference: "high-performance"
        };

        let gl = canvas.getContext("webgl2", params);
        const isWebGL2 = Boolean(gl);
        if (!gl) {
            gl = canvas.getContext("webgl", params) || canvas.getContext("experimental-webgl", params);
        }
        if (!gl) return null;

        let halfFloatTexType;
        let supportLinearFiltering;

        if (isWebGL2) {
            gl.getExtension("EXT_color_buffer_float");
            supportLinearFiltering = Boolean(gl.getExtension("OES_texture_float_linear"));
            halfFloatTexType = gl.HALF_FLOAT;
        } else {
            const halfFloat = gl.getExtension("OES_texture_half_float");
            supportLinearFiltering = Boolean(gl.getExtension("OES_texture_half_float_linear"));
            halfFloatTexType = halfFloat ? halfFloat.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
        }

        gl.clearColor(0.0, 0.0, 0.0, 0.0);

        let formatRGBA = this.getSupportedFormat(gl, isWebGL2 ? gl.RGBA16F : gl.RGBA, gl.RGBA, halfFloatTexType);
        let formatRG = this.getSupportedFormat(gl, isWebGL2 ? gl.RG16F : gl.RGBA, isWebGL2 ? gl.RG : gl.RGBA, halfFloatTexType);
        let formatR = this.getSupportedFormat(gl, isWebGL2 ? gl.R16F : gl.RGBA, isWebGL2 ? gl.RED : gl.RGBA, halfFloatTexType);

        if (!formatRGBA) {
            formatRGBA = { internalFormat: gl.RGBA, format: gl.RGBA };
            formatRG = { internalFormat: gl.RGBA, format: gl.RGBA };
            formatR = { internalFormat: gl.RGBA, format: gl.RGBA };
            halfFloatTexType = gl.UNSIGNED_BYTE;
            supportLinearFiltering = true;
        }

        return {
            gl,
            isWebGL2,
            ext: {
                formatRGBA,
                formatRG,
                formatR,
                halfFloatTexType,
                supportLinearFiltering
            }
        };
    }

    getSupportedFormat(gl, internalFormat, format, type) {
        if (!this.supportRenderTextureFormat(gl, internalFormat, format, type)) {
            if (!this.isWebGL2) return null;
            switch (internalFormat) {
                case gl.R16F:
                    return this.getSupportedFormat(gl, gl.RG16F, gl.RG, type);
                case gl.RG16F:
                    return this.getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
                default:
                    return null;
            }
        }
        return { internalFormat, format };
    }

    supportRenderTextureFormat(gl, internalFormat, format, type) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(fbo);
        gl.deleteTexture(texture);
        return status === gl.FRAMEBUFFER_COMPLETE;
    }

    compileShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const log = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error(`WebGL shader error: ${log}`);
        }
        return shader;
    }

    createProgram(vertexShader, fragmentSource) {
        const gl = this.gl;
        const fragmentShader = this.compileShader(gl.FRAGMENT_SHADER, fragmentSource);
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.bindAttribLocation(program, 0, "aPosition");
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const log = gl.getProgramInfoLog(program);
            gl.deleteProgram(program);
            gl.deleteShader(fragmentShader);
            throw new Error(`WebGL link error: ${log}`);
        }
        gl.deleteShader(fragmentShader);

        const uniforms = {};
        const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < count; i++) {
            const info = gl.getActiveUniform(program, i);
            if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
        }
        return {
            program,
            uniforms,
            bind: () => gl.useProgram(program)
        };
    }

    initQuadBuffer() {
        const gl = this.gl;
        this.quadBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);

        this.quadIndexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadIndexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);

        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);
    }

    blit(target) {
        const gl = this.gl;
        if (target == null) {
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        } else {
            gl.viewport(0, 0, target.width, target.height);
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        }
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    initPrograms() {
        const gl = this.gl;
        const filteringDefine = this.ext.supportLinearFiltering ? "" : "#define MANUAL_FILTERING\n";

        const baseVertex = this.compileShader(
            gl.VERTEX_SHADER,
            `
            precision highp float;
            attribute vec2 aPosition;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform vec2 texelSize;
            void main () {
                vUv = aPosition * 0.5 + 0.5;
                vL = vUv - vec2(texelSize.x, 0.0);
                vR = vUv + vec2(texelSize.x, 0.0);
                vT = vUv + vec2(0.0, texelSize.y);
                vB = vUv - vec2(0.0, texelSize.y);
                gl_Position = vec4(aPosition, 0.0, 1.0);
            }
            `
        );

        const clearFrag = `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            uniform sampler2D uTexture;
            uniform float value;
            void main () {
                gl_FragColor = value * texture2D(uTexture, vUv);
            }
        `;

        const splatFrag = `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            uniform sampler2D uTarget;
            uniform float aspectRatio;
            uniform vec3 color;
            uniform vec2 point;
            uniform float radius;
            void main () {
                vec2 p = vUv - point.xy;
                p.x *= aspectRatio;
                vec3 splat = exp(-dot(p, p) / radius) * color;
                vec3 base = texture2D(uTarget, vUv).xyz;
                gl_FragColor = vec4(base + splat, 1.0);
            }
        `;

        const advectionFrag = `
            precision highp float;
            precision highp sampler2D;
            ${filteringDefine}
            varying vec2 vUv;
            uniform sampler2D uVelocity;
            uniform sampler2D uSource;
            uniform vec2 texelSize;
            uniform vec2 dyeTexelSize;
            uniform float dt;
            uniform float dissipation;

            vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
                vec2 st = uv / tsize - 0.5;
                vec2 iuv = floor(st);
                vec2 fuv = fract(st);
                vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
                vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
                vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
                vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
                return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
            }

            void main () {
            #ifdef MANUAL_FILTERING
                vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
                vec4 result = bilerp(uSource, coord, dyeTexelSize);
            #else
                vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
                vec4 result = texture2D(uSource, coord);
            #endif
                float decay = 1.0 + dissipation * dt;
                gl_FragColor = result / decay;
            }
        `;

        const divergenceFrag = `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uVelocity, vL).x;
                float R = texture2D(uVelocity, vR).x;
                float T = texture2D(uVelocity, vT).y;
                float B = texture2D(uVelocity, vB).y;
                vec2 C = texture2D(uVelocity, vUv).xy;
                if (vL.x < 0.0) { L = -C.x; }
                if (vR.x > 1.0) { R = -C.x; }
                if (vT.y > 1.0) { T = -C.y; }
                if (vB.y < 0.0) { B = -C.y; }
                float div = 0.5 * (R - L + T - B);
                gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
            }
        `;

        const curlFrag = `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uVelocity, vL).y;
                float R = texture2D(uVelocity, vR).y;
                float T = texture2D(uVelocity, vT).x;
                float B = texture2D(uVelocity, vB).x;
                float vorticity = R - L - T + B;
                gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
            }
        `;

        const vorticityFrag = `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform sampler2D uVelocity;
            uniform sampler2D uCurl;
            uniform float curl;
            uniform float dt;
            void main () {
                float L = texture2D(uCurl, vL).x;
                float R = texture2D(uCurl, vR).x;
                float T = texture2D(uCurl, vT).x;
                float B = texture2D(uCurl, vB).x;
                float C = texture2D(uCurl, vUv).x;
                vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
                force /= length(force) + 0.0001;
                force *= curl * C;
                force.y *= -1.0;
                vec2 velocity = texture2D(uVelocity, vUv).xy;
                velocity += force * dt;
                velocity = min(max(velocity, -1000.0), 1000.0);
                gl_FragColor = vec4(velocity, 0.0, 1.0);
            }
        `;

        const pressureFrag = `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uPressure;
            uniform sampler2D uDivergence;
            void main () {
                float L = texture2D(uPressure, vL).x;
                float R = texture2D(uPressure, vR).x;
                float T = texture2D(uPressure, vT).x;
                float B = texture2D(uPressure, vB).x;
                float divergence = texture2D(uDivergence, vUv).x;
                float pressure = (L + R + B + T - divergence) * 0.25;
                gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
            }
        `;

        const gradientSubtractFrag = `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uPressure;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uPressure, vL).x;
                float R = texture2D(uPressure, vR).x;
                float T = texture2D(uPressure, vT).x;
                float B = texture2D(uPressure, vB).x;
                vec2 velocity = texture2D(uVelocity, vUv).xy;
                velocity.xy -= vec2(R - L, T - B);
                gl_FragColor = vec4(velocity, 0.0, 1.0);
            }
        `;

        const displayFrag = `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            uniform sampler2D uTexture;
            void main () {
                vec3 c = texture2D(uTexture, vUv).rgb;
                float lum = max(c.r, max(c.g, c.b));
                float alpha = clamp(pow(lum, 0.92) * 0.92, 0.0, 0.36);
                gl_FragColor = vec4(c * alpha, alpha);
            }
        `;

        this.programs = {
            clear: this.createProgram(baseVertex, clearFrag),
            splat: this.createProgram(baseVertex, splatFrag),
            advection: this.createProgram(baseVertex, advectionFrag),
            divergence: this.createProgram(baseVertex, divergenceFrag),
            curl: this.createProgram(baseVertex, curlFrag),
            vorticity: this.createProgram(baseVertex, vorticityFrag),
            pressure: this.createProgram(baseVertex, pressureFrag),
            gradientSubtract: this.createProgram(baseVertex, gradientSubtractFrag),
            display: this.createProgram(baseVertex, displayFrag)
        };

        gl.deleteShader(baseVertex);
    }

    getResolution(baseResolution) {
        const w = Math.max(1, this.width || window.innerWidth || 1280);
        const h = Math.max(1, this.height || window.innerHeight || 720);
        let aspectRatio = w / h;
        if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
        const min = Math.round(baseResolution);
        const max = Math.round(baseResolution * aspectRatio);
        return w > h ? { width: max, height: min } : { width: min, height: max };
    }

    createFBO(w, h, internalFormat, format, type, filter) {
        const gl = this.gl;
        gl.activeTexture(gl.TEXTURE0);
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        gl.viewport(0, 0, w, h);
        gl.clear(gl.COLOR_BUFFER_BIT);

        return {
            texture,
            fbo,
            width: w,
            height: h,
            texelSizeX: 1.0 / w,
            texelSizeY: 1.0 / h,
            attach: (id) => {
                gl.activeTexture(gl.TEXTURE0 + id);
                gl.bindTexture(gl.TEXTURE_2D, texture);
                return id;
            }
        };
    }

    createDoubleFBO(w, h, internalFormat, format, type, filter) {
        let fbo1 = this.createFBO(w, h, internalFormat, format, type, filter);
        let fbo2 = this.createFBO(w, h, internalFormat, format, type, filter);
        return {
            width: w,
            height: h,
            texelSizeX: fbo1.texelSizeX,
            texelSizeY: fbo1.texelSizeY,
            get read() { return fbo1; },
            set read(val) { fbo1 = val; },
            get write() { return fbo2; },
            set write(val) { fbo2 = val; },
            swap() {
                const temp = fbo1;
                fbo1 = fbo2;
                fbo2 = temp;
            }
        };
    }

    initFramebuffers() {
        const gl = this.gl;
        const simRes = this.getResolution(this.config.simResolution);
        const dyeRes = this.getResolution(this.config.dyeResolution);
        const texType = this.ext.halfFloatTexType;
        const filtering = this.ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

        const rgba = this.ext.formatRGBA;
        const rg = this.ext.formatRG;
        const r = this.ext.formatR;

        this.dye = this.createDoubleFBO(dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);
        this.velocity = this.createDoubleFBO(simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
        this.divergence = this.createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
        this.curl = this.createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
        this.pressure = this.createDoubleFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    }

    resizeCanvas() {
        if (!this.canvas || !this.gl) return false;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(1, Math.floor((window.innerWidth || 1280) * dpr));
        const h = Math.max(1, Math.floor((window.innerHeight || 720) * dpr));
        this.width = window.innerWidth || 1280;
        this.height = window.innerHeight || 720;

        if (this.canvas.width !== w || this.canvas.height !== h) {
            this.canvas.width = w;
            this.canvas.height = h;
            return true;
        }
        return false;
    }

    onResize() {
        if (this.resizeCanvas() && this.gl) {
            this.initFramebuffers();
        }
    }

    onVisibilityChange() {
        if (document.hidden && this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    bindEvents() {
        window.addEventListener("pointermove", this.onPointerMove, { passive: true });
        window.addEventListener("resize", this.onResize, { passive: true });
        document.addEventListener("visibilitychange", this.onVisibilityChange);
    }

    correctRadius(radius) {
        const aspect = this.width / Math.max(1, this.height);
        return aspect > 1 ? radius * aspect : radius;
    }

    splat(nx, ny, dx, dy, color) {
        const gl = this.gl;
        const aspect = this.width / Math.max(1, this.height);

        this.programs.splat.bind();
        gl.uniform1i(this.programs.splat.uniforms.uTarget, this.velocity.read.attach(0));
        gl.uniform1f(this.programs.splat.uniforms.aspectRatio, aspect);
        gl.uniform2f(this.programs.splat.uniforms.point, nx, ny);
        gl.uniform3f(this.programs.splat.uniforms.color, dx, dy, 0.0);
        gl.uniform1f(this.programs.splat.uniforms.radius, this.correctRadius(this.config.splatRadius));
        this.blit(this.velocity.write);
        this.velocity.swap();

        gl.uniform1i(this.programs.splat.uniforms.uTarget, this.dye.read.attach(0));
        gl.uniform3f(this.programs.splat.uniforms.color, color[0], color[1], color[2]);
        gl.uniform1f(this.programs.splat.uniforms.radius, this.correctRadius(this.config.splatRadius * 1.45));
        this.blit(this.dye.write);
        this.dye.swap();

        this.splatCount++;
    }

    onPointerMove(event) {
        if (this.destroyed || this.reduceMotion || document.hidden || !this.gl) return;
        if (event.pointerType === "touch") return;

        const x = event.clientX;
        const y = event.clientY;
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();

        if (!this.hasPointer) {
            this.hasPointer = true;
            this.lastX = x;
            this.lastY = y;
            this.lastMoveTime = now;
            return;
        }

        const rawDx = x - this.lastX;
        const rawDy = y - this.lastY;
        const dist = Math.hypot(rawDx, rawDy);
        if (dist < 0.4) return;

        const w = Math.max(1, this.width);
        const h = Math.max(1, this.height);

        const steps = Math.min(8, Math.max(1, Math.floor(dist / 12)));
        const speedNorm = Math.min(1.8, dist / 24);
        const mixWeight = Math.min(1, dist / 45);

        const r = (this.config.ashColor[0] * (1 - mixWeight) + this.config.warmColor[0] * mixWeight) * this.config.dyeIntensity * (0.45 + 0.55 * speedNorm);
        const g = (this.config.ashColor[1] * (1 - mixWeight) + this.config.warmColor[1] * mixWeight) * this.config.dyeIntensity * (0.45 + 0.55 * speedNorm);
        const b = (this.config.ashColor[2] * (1 - mixWeight) + this.config.warmColor[2] * mixWeight) * this.config.dyeIntensity * (0.45 + 0.55 * speedNorm);

        const ndx = (rawDx / w) * this.config.splatForce;
        const ndy = -(rawDy / h) * this.config.splatForce;

        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const px = this.lastX + rawDx * t;
            const py = this.lastY + rawDy * t;
            const nx = px / w;
            const ny = 1.0 - py / h;
            this.splat(nx, ny, ndx / steps, ndy / steps, [r / steps, g / steps, b / steps]);
        }

        this.lastX = x;
        this.lastY = y;
        this.lastMoveTime = now;

        if (this.rafId === null) {
            this.lastFrameTime = now;
            this.rafId = requestAnimationFrame(this.loop);
        }
    }

    step(dt) {
        const gl = this.gl;
        gl.disable(gl.BLEND);

        // 1. Curl of velocity field
        this.programs.curl.bind();
        gl.uniform2f(this.programs.curl.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        gl.uniform1i(this.programs.curl.uniforms.uVelocity, this.velocity.read.attach(0));
        this.blit(this.curl);

        // 2. Vorticity confinement (organic swirling smoke wakes & eddies)
        this.programs.vorticity.bind();
        gl.uniform2f(this.programs.vorticity.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        gl.uniform1i(this.programs.vorticity.uniforms.uVelocity, this.velocity.read.attach(0));
        gl.uniform1i(this.programs.vorticity.uniforms.uCurl, this.curl.attach(1));
        gl.uniform1f(this.programs.vorticity.uniforms.curl, this.config.curl);
        gl.uniform1f(this.programs.vorticity.uniforms.dt, dt);
        this.blit(this.velocity.write);
        this.velocity.swap();

        // 3. Divergence
        this.programs.divergence.bind();
        gl.uniform2f(this.programs.divergence.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        gl.uniform1i(this.programs.divergence.uniforms.uVelocity, this.velocity.read.attach(0));
        this.blit(this.divergence);

        // 4. Clear pressure
        this.programs.clear.bind();
        gl.uniform1i(this.programs.clear.uniforms.uTexture, this.pressure.read.attach(0));
        gl.uniform1f(this.programs.clear.uniforms.value, this.config.pressure);
        this.blit(this.pressure.write);
        this.pressure.swap();

        // 5. Jacobi Pressure Projection
        this.programs.pressure.bind();
        gl.uniform2f(this.programs.pressure.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        gl.uniform1i(this.programs.pressure.uniforms.uDivergence, this.divergence.attach(0));
        for (let i = 0; i < this.config.pressureIterations; i++) {
            gl.uniform1i(this.programs.pressure.uniforms.uPressure, this.pressure.read.attach(1));
            this.blit(this.pressure.write);
            this.pressure.swap();
        }

        // 6. Subtract Pressure Gradient (incompressible flow)
        this.programs.gradientSubtract.bind();
        gl.uniform2f(this.programs.gradientSubtract.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        gl.uniform1i(this.programs.gradientSubtract.uniforms.uPressure, this.pressure.read.attach(0));
        gl.uniform1i(this.programs.gradientSubtract.uniforms.uVelocity, this.velocity.read.attach(1));
        this.blit(this.velocity.write);
        this.velocity.swap();

        // 7. Advect Velocity & Subtle Upward Thermal Buoyancy drift via UV shift
        this.programs.advection.bind();
        gl.uniform2f(this.programs.advection.uniforms.texelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        if (!this.ext.supportLinearFiltering) {
            gl.uniform2f(this.programs.advection.uniforms.dyeTexelSize, this.velocity.texelSizeX, this.velocity.texelSizeY);
        }
        const velocityId = this.velocity.read.attach(0);
        gl.uniform1i(this.programs.advection.uniforms.uVelocity, velocityId);
        gl.uniform1i(this.programs.advection.uniforms.uSource, velocityId);
        gl.uniform1f(this.programs.advection.uniforms.dt, dt);
        gl.uniform1f(this.programs.advection.uniforms.dissipation, this.config.velocityDissipation);
        this.blit(this.velocity.write);
        this.velocity.swap();

        // 8. Advect Dye
        if (!this.ext.supportLinearFiltering) {
            gl.uniform2f(this.programs.advection.uniforms.dyeTexelSize, this.dye.texelSizeX, this.dye.texelSizeY);
        }
        gl.uniform1i(this.programs.advection.uniforms.uVelocity, this.velocity.read.attach(0));
        gl.uniform1i(this.programs.advection.uniforms.uSource, this.dye.read.attach(1));
        gl.uniform1f(this.programs.advection.uniforms.dissipation, this.config.densityDissipation);
        this.blit(this.dye.write);
        this.dye.swap();
    }

    render() {
        const gl = this.gl;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        this.programs.display.bind();
        gl.uniform1i(this.programs.display.uniforms.uTexture, this.dye.read.attach(0));
        this.blit(null);
        gl.disable(gl.BLEND);
    }

    loop(now) {
        if (this.destroyed || document.hidden || !this.gl) {
            this.rafId = null;
            return;
        }

        const dt = Math.min((now - (this.lastFrameTime || now)) / 1000, 0.01667) || 0.016;
        this.lastFrameTime = now;

        this.step(dt);
        this.render();

        if (now - this.lastMoveTime < this.config.idleSleepMs) {
            this.rafId = requestAnimationFrame(this.loop);
        } else {
            this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
            this.gl.clearColor(0.0, 0.0, 0.0, 0.0);
            this.gl.clear(this.gl.COLOR_BUFFER_BIT);
            this.rafId = null;
        }
    }

    destroy() {
        this.destroyed = true;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        window.removeEventListener("pointermove", this.onPointerMove);
        window.removeEventListener("resize", this.onResize);
        document.removeEventListener("visibilitychange", this.onVisibilityChange);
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

// 대문사진: 배경은 가만히 두고 캐릭터 조각과 이름 글자만 5초짜리 움직임을 이어 갑니다
// 머리는 통째로 기울기만 하므로 얼굴과 볼이 늘어나지 않습니다
(() => {
// 좌표는 그림을 가로 1360, 세로 765로 봤을 때의 위치입니다
// breath: 몸이 숨쉬는 크기, base: 움직이지 않는 바닥 높이
// head  : 고개를 기울이는 목의 자리와 각도
// swing : 팔과 꼬리. [어깨x, 어깨y, 끝x, 끝y, 부드럽게 이어지는 길이, 각도, 5초에 몇 번, 시작 시점, 고개를 따라가는 정도]
const WHO = {
    momozzi: {
        breath: .016, base: 560, middle: 540, phoneX: .285,
        head: { at: [480, 400], angle: .028, turns: 1 },
        swing: {
            arm: [602, 402, 636, 325, 60, .075, 3, 0, .6],
            tail: [640, 492, 662, 492, 14, .1, 3, 1],
        },
        sprout: [480, 184, .1, 3],
        eyes: [[428, 313, 17, 18], [531, 284, 16, 17]],
    },
    ppori: {
        breath: 0, base: 9999, middle: 760, phoneX: .5,
        float: 7,
        head: { at: [680, 480], angle: .035, turns: 1 },
        swing: {
            tail: [838, 480, 950, 425, 70, .1, 2, .6],
            far: [604, 520, 535, 540, 45, .09, 3, 0],
            near: [742, 520, 625, 520, 70, .06, 3, 3.14],
        },
        sprout: [622, 290, .1, 3],
        eyes: [[552, 412, 12, 17], [642, 399, 18, 18]],
    },
    bakha: {
        breath: .018, base: 640, middle: 700, phoneX: .5,
        head: { at: [690, 480], angle: .035, turns: 1 },
        swing: {
            tail: [815, 615, 880, 520, 90, .11, 2, .8],
            leaf: [738, 550, 640, 540, 50, .025, 2, 1.6],
        },
        eyes: [],
    },
    seolgi: {
        breath: .016, base: 640, middle: 685, phoneX: .5,
        head: { at: [685, 440], angle: .022, turns: 1 },
        swing: {
            left: [596, 462, 540, 390, 80, .045, 2, 0],
            right: [766, 462, 820, 390, 80, .045, 2, 3.14],
            tail: [776, 575, 830, 540, 45, .12, 2, .8],
        },
        eyes: [], // 큰 눈을 또렷하게 뜨고 있습니다
    },
};

const hero = document.querySelector(".hero");
const canvas = document.getElementById("heroMove");
const who = hero.dataset.who;
const me = WHO[who];
const parts = window.PARTS[who];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
if (!gl) return canvas.remove(); // 안 되는 기기에서는 멈춘 그림이 보입니다

const LOOP = 5; // 초
const W = 2 * Math.PI / LOOP;
const limit = (x, a, b) => Math.min(Math.max(x, a), b);
const smooth = (x) => { x = limit(x, 0, 1); return x * x * (3 - 2 * x); };
const bump = (x) => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
const spin = (x, y, cx, cy, a) => [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
];

// ========== 그리는 식 ==========
const VERT = `#version 300 es
in vec2 spot, tex; uniform vec4 view; out vec2 uv;
void main() { uv = tex; vec2 s = (spot / vec2(1360., 765.) - view.xy) / view.zw * 2. - 1.; gl_Position = vec4(s.x, -s.y, 0, 1); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D pic;
uniform vec4 area;      // 이 조각의 자리
uniform vec4 eye[2];    // 깜박이는 눈 (머리 조각만)
uniform float blink, dim;
vec3 at(vec2 p) { vec4 c = texture(pic, (p - area.xy) / area.zw); return c.rgb / max(c.a, .01); }
void main() {
    vec4 c = texture(pic, uv);
    if (dim > 0.) c.rgb *= mix(1., .42, smoothstep(.38, .1, gl_FragCoord.y / dim));
    if (blink > .01) for (int i = 0; i < 2; i++) {
        vec4 e = eye[i]; if (e.z <= 0.) continue;
        vec2 p = area.xy + uv * area.zw; float x = (p.x - e.x) / e.z; if (abs(x) >= 1.) continue;
        float k = sqrt(1. - x * x), top = e.y - e.w * k, low = e.y + e.w * k;
        if (p.y < top - 1. || p.y > low + 1.) continue;
        float shut = e.y + e.w * .75 * k, up = mix(top, shut, blink), dn = mix(low, shut, blink);
        vec3 lid = at(vec2(p.x, top - 2. - (p.y - top) * .12));
        c.rgb = mix(c.rgb, lid, max(1. - smoothstep(up - .8, up + .8, p.y), smoothstep(dn - .8, dn + .8, p.y)));
        c.rgb = mix(c.rgb, vec3(.09, .06, .05), (1. - smoothstep(.8, 1.9, abs(p.y - up))) * smoothstep(.1, .4, blink) * smoothstep(0., .35, k));
    }
    o = c;
}`;
const prog = gl.createProgram();
for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return canvas.remove();
    }
    gl.attachShader(prog, shader);
}
gl.linkProgram(prog);
gl.useProgram(prog);
gl.enable(gl.BLEND);
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
const U = Object.fromEntries(["view", "area", "eye", "blink", "dim"].map((name) => [name, gl.getUniformLocation(prog, name)]));
gl.uniform4fv(U.eye, new Float32Array(8).map((_, i) => me.eyes[i >> 2]?.[i & 3] ?? 0));

// 조각마다 촘촘한 그물을 씌우고, 그물의 점을 옮겨서 움직입니다
const GRID = 20;
const index = [];
for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    const i = y * (GRID + 1) + x;
    index.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1);
}
const mesh = new Float32Array((GRID + 1) ** 2 * 4);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, mesh.byteLength, gl.DYNAMIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
["spot", "tex"].forEach((name, i) => {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 16, i * 8);
});
function piece(pic, [x, y, w, h], move, [u, v, uw, vh] = [0, 0, 1, 1]) {
    let n = 0;
    for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) {
        const a = i / GRID, b = j / GRID;
        const spot = move ? move(x + a * w, y + b * h) : [x + a * w, y + b * h];
        mesh[n++] = spot[0];
        mesh[n++] = spot[1];
        mesh[n++] = u + a * uw;
        mesh[n++] = v + b * vh;
    }
    gl.bindTexture(gl.TEXTURE_2D, pic);
    gl.uniform4f(U.area, x, y, w, h);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
}

// ========== 보이는 부분 맞추기 ==========
const NAME = [685.6, 177.3, 543.3, 237.5]; // 모모찌 이름과 테두리의 원래 자리
let view = [0, 0, 1, 1];
let label = null; // 휴대폰의 모모찌만: 이름을 캐릭터 아래에 따로 놓는 자리
function fit() {
    const w = hero.clientWidth, h = hero.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const shape = w / h / (1360 / 765);
    const vw = Math.min(1, shape), vh = Math.min(1, 1 / shape), phone = shape < .72;
    view = [limit((phone ? me.phoneX : .5) - vw / 2, 0, 1 - vw), (1 - vh) * .12, vw, vh];
    label = null;
    if (phone && who === "momozzi") {
        const wide = vw * 1360 * .9, tall = wide * NAME[3] / NAME[2];
        label = [(view[0] + vw * .05) * 1360, (view[1] + vh * .98) * 765 - tall, wide / NAME[2]];
    }
}
const place = (x, y) => label ? [label[0] + (x - NAME[0]) * label[2], label[1] + (y - NAME[1]) * label[2]] : [x, y];

// ========== 마우스나 손가락이 가까우면 글자가 커집니다 ==========
let finger = null;
const near = parts.letters.map(() => 0);
function point(e) {
    const r = hero.getBoundingClientRect();
    finger = [(view[0] + (e.clientX - r.left) / r.width * view[2]) * 1360, (view[1] + (e.clientY - r.top) / r.height * view[3]) * 765];
}
hero.addEventListener("pointermove", point);
hero.addEventListener("pointerdown", point);
["pointerleave", "pointercancel"].forEach((type) => hero.addEventListener(type, () => (finger = null)));

// ========== 한 장면 그리기 ==========
const pics = {};
function draw(sec) {
    const t = sec % LOOP;
    gl.uniform4fv(U.view, view);
    gl.uniform1f(U.blink, 0);
    gl.uniform1f(U.dim, label ? canvas.height : 0);
    piece(pics.back, [0, 0, 1360, 765]);

    // 몸: 바닥은 그대로 두고 위로 갈수록 조금씩 부풉니다
    const air = me.breath * Math.sin(2 * W * t);
    const lift = me.float ? me.float * Math.sin(2 * W * t) : 0;
    const lean = me.float ? .012 * Math.sin(2 * W * t + 1) : 0;
    const body = (x, y) => {
        const up = Math.max(me.base - y, 0);
        const spot = [x + (x - me.middle) * air * .5 * smooth(up / 80), y - up * air];
        if (!me.float) return spot;
        const s = spin(spot[0], spot[1], 720, 480, lean);
        return [s[0], s[1] - lift];
    };
    // 머리: 모양은 그대로, 목을 중심으로 기울기만 합니다
    const [nx, ny] = me.head.at;
    const neck = body(nx, ny);
    const tilt = me.head.angle * Math.sin(me.head.turns * W * t) + lean;
    const head = (x, y) => {
        const s = spin(x, y, nx, ny, tilt);
        return [s[0] + neck[0] - nx, s[1] + neck[1] - ny];
    };
    // 팔과 꼬리: 어깨에서는 몸에 붙어 있고 끝으로 갈수록 흔들립니다
    const swing = ([ax, ay, bx, by, reach, angle, turns, start, follow = 0]) => {
        const far = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / far, dy = (by - ay) / far;
        const now = angle * Math.sin(turns * W * t + start) + tilt * follow;
        return (x, y) => body(...spin(x, y, ax, ay, now * smooth(((x - ax) * dx + (y - ay) * dy) / reach)));
    };
    const blink = Math.max(bump((t - 1.6) / .26), bump((t - 4.1) / .26)); // 5초에 두 번
    for (const name of parts.order) {
        let move = body;
        if (name === "head") move = head;
        else if (name === "sprout") move = (x, y) => head(...spin(x, y, me.sprout[0], me.sprout[1], me.sprout[2] * Math.sin(me.sprout[3] * W * t + 1)));
        else if (me.swing[name]) move = swing(me.swing[name]);
        gl.uniform1f(U.blink, name === "head" && me.eyes.length ? blink : 0);
        piece(pics[name], parts.at[name], move);
    }
    gl.uniform1f(U.blink, 0);
    gl.uniform1f(U.dim, 0);

    // 이름: 왼쪽 글자부터 차례로 폴짝
    if (label) piece(pics.frame, NAME, place);
    parts.letters.forEach(([x, y, w, h, ...cut], i) => {
        const cx = x + w / 2, foot = y + h, spot = place(cx, y + h / 2);
        const want = finger ? Math.max(0, 1 - Math.hypot(finger[0] - spot[0], (finger[1] - spot[1]) * .8) / 110) : 0;
        near[i] += (want - near[i]) * .16;
        const step = (t - .3 - i * .18) / .9;
        const hop = bump(step) * 11 + near[i] * 8;
        const press = .1 * (bump((step + .22) / .3) + bump((step - .92) / .3)); // 뛰기 전과 내려온 뒤에 살짝 납작
        const size = 1 + near[i] * .14;
        const tip = .03 * Math.sin(W * t + i * .9) + near[i] * .07 * Math.sin(6 * W * t);
        piece(pics.letters, [x, y, w, h], (px, py) => {
            const s = spin(cx + (px - cx) * size * (1 + press * .6), foot + (py - foot) * size * (1 - press), cx, foot, tip);
            return place(s[0], s[1] - hop);
        }, cut);
    });
}

// ========== 그림을 올리고 시작 ==========
const load = (name) => new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => {
        pics[name] = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, pics[name]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        ok();
    };
    img.onerror = no;
    img.src = window.HERO_DATA?.[name] || `images/${who}/move/${name}.webp`;
});
const names = ["back", "letters", ...parts.order];
if (who === "momozzi") names.push("frame");
let clock = 0;
Promise.all(names.map(load)).then(() => {
    fit();
    draw(0);
    new ResizeObserver(() => { fit(); draw(calm.matches ? 0 : clock); }).observe(hero);
    let seen = true, last = 0;
    new IntersectionObserver(([box]) => (seen = box.isIntersecting)).observe(hero);
    // 화면 확인용: 주소 끝에 #t=1.2 를 붙이면 그 순간에서 멈춥니다
    const stop = location.hash.match(/^#t=([\d.]+)$/);
    if (stop) {
        addEventListener("hashchange", () => draw(clock = +location.hash.slice(3)));
        return draw(clock = +stop[1]);
    }
    (function loop(now) {
        requestAnimationFrame(loop);
        const step = Math.min((now - last) / 1000 || 0, .05);
        last = now;
        if (!seen || calm.matches) return; // 안 보일 때는 쉬어 갑니다
        clock += step;
        draw(clock);
    })(0);
}).catch(() => canvas.remove());
})();

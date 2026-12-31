// 스트로커스 브랜드 필름 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const video = $("video");

// 고른 장면부터 재생하고 영상 자리로 올라갑니다
function playFrom(time, move) {
    video.currentTime = time;
    video.play().catch(() => {});
    if (move) $("film").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
}

// ========== 영상의 흐름 [시작, 끝, 종류, 이름] ==========
const parts = [
    [0, 5.7, "play", "흑백 경기와 브랜드 이름"],
    [5.7, 8.6, "item", "첫 제품과 로고"],
    [8.6, 17.4, "play", "기능 자막을 얹은 경기"],
    [17.4, 20.6, "item", "유니폼과 라켓"],
    [20.6, 25.6, "play", "정확함, 힘, 속도"],
    [25.6, 33, "item", "일상복, 가방, 로고"],
];
$("tape").innerHTML = parts
    .map(([start, end, type, name]) => `<button type="button" class="${type}" style="flex:${end - start}" data-t="${start}" aria-label="${Math.floor(start)}초부터 ${name}" title="${name}"></button>`)
    .join("");
const cells = [...$("tape").children];
cells.forEach((cell) => cell.addEventListener("click", () => playFrom(+cell.dataset.t)));
video.addEventListener("timeupdate", () => {
    cells.forEach((cell, i) => cell.classList.toggle("on", video.currentTime >= parts[i][0] && video.currentTime < parts[i][1]));
});

// ========== 랠리 ==========
const hits = [
    ["n0", 0, "play", "오프닝", "브랜드 이름과 첫 스윙"],
    ["n1", 5.8, "item", "첫 제품", "화면을 나눠 입은 모습부터"],
    ["n2", 13, "play", "기능 자막", "경기 장면 위의 한 단어"],
    ["n3", 18.9, "item", "라켓", "경기 화면과 겹쳐 나오는 라켓"],
    ["n4", 25.8, "item", "라이프스타일", "코트 밖에서 입는 옷"],
];
const court = $("court");
hits.forEach(([img, time, type, name, text]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hit ${type}`;
    btn.innerHTML = `<img src="images/${img}.webp" width="960" height="540" alt="" loading="lazy"><b>${name}</b><span>${text}</span>`;
    btn.addEventListener("click", () => playFrom(time, true));
    court.append(btn);
});

// ========== 스크롤: 영상이 커지고 셔틀콕이 네트를 넘습니다 ==========
if (!calm) {
    const move = () => {
        const top = $("film").getBoundingClientRect().top;
        $("film").style.setProperty("--grow", Math.min(1, Math.max(0, 1 - top / (innerHeight * 0.6))));
        const box = court.getBoundingClientRect();
        const y = Math.min(1, Math.max(0, (innerHeight * 0.55 - box.top) / box.height));
        court.style.setProperty("--y", y);
        court.style.setProperty("--x", -Math.cos(y * Math.PI * 3));
    };
    addEventListener("scroll", move, { passive: true });
    move();
}

// ========== 앞과 뒤 ==========
const uniforms = [
    ["uni", "화이트 유니폼의 앞모습과 뒷모습", "소매와 옆선의 블루 그라데이션"],
    ["uni2", "라벤더 유니폼의 앞모습과 뒷모습", "어깨를 따라 흐르는 검은 라인"],
];
const pick = document.querySelectorAll("#pair .btn");
pick.forEach((btn, i) => btn.addEventListener("click", () => {
    pick.forEach((b, n) => {
        b.classList.toggle("active", n === i);
        b.setAttribute("aria-pressed", n === i);
    });
    $("pairImg").src = `images/${uniforms[i][0]}.webp`;
    $("pairImg").alt = uniforms[i][1];
    $("pairText").textContent = uniforms[i][2];
}));

// ========== 옷 넘기기 ==========
new Swiper("#rail", {
    slidesPerView: "auto",
    spaceBetween: 12,
    breakpoints: { 992: { spaceBetween: 20 } },
    speed: calm ? 0 : 600,
    grabCursor: true,
    keyboard: { enabled: true },
    mousewheel: { forceToAxis: true },
    navigation: { prevEl: "#prev", nextEl: "#next" },
    pagination: { el: "#rail .meter", type: "progressbar" },
    a11y: { prevSlideMessage: "이전 옷", nextSlideMessage: "다음 옷" },
});

// ========== 손으로 밀어 보는 모션: 원본 사진을 막대가 움직인 만큼(--p, 0~1) 옮깁니다 ==========
// 분할 화면: 사진을 네 칸으로 나누고 칸마다 다른 만큼 어긋나게 둡니다 [칸 위치 x, y, 어긋남 x, y]
const split = [[0, 0, 34, 26], [100, 0, -20, 12], [0, 100, 20, -30], [100, 100, -38, -14]]
    .map(([x, y, dx, dy]) => `<i class="cut" style="left:${x / 2}%;top:${y / 2}%;--bx:${x}%;--by:${y}%;--dx:${dx}%;--dy:${dy}%"></i>`)
    .join("") + `<img src="images/uni.webp" alt="" loading="lazy">`;

// 유리 파편: 가운데에서 퍼지는 금을 따라 사진을 조각냅니다
const spokes = [4, 27, 55, 78, 101, 131, 156, 183, 207, 236, 259, 284, 311, 338];
const point = (deg, r) => [50 + Math.cos(deg * Math.PI / 180) * r, 50 + Math.sin(deg * Math.PI / 180) * r * 1.6];
const shards = spokes.flatMap((from, i) => {
    const to = i + 1 < spokes.length ? spokes[i + 1] : spokes[0] + 360;
    const mid = (from + to) / 2;
    const ring = [17 + (i % 3) * 5, 17 + ((i + 1) % spokes.length % 3) * 5];
    return [[[50, 50], point(from, ring[0]), point(to, ring[1])], [point(from, ring[0]), point(from, 95), point(to, 95), point(to, ring[1])]]
        .map((shape, far) => {
            const [x, y] = point(mid, far ? 38 : 12);
            const [goX, goY] = point(mid, far ? 75 : 100);
            const path = shape.map(([px, py]) => `${px.toFixed(1)}% ${py.toFixed(1)}%`).join(",");
            return `<i class="shard" style="clip-path:polygon(${path});transform-origin:${x.toFixed(1)}% ${y.toFixed(1)}%;--gx:${(goX - 50).toFixed(1)}%;--gy:${(goY - 50).toFixed(1)}%;--turn:${(i % 2 ? 1 : -1) * (50 + i * 9)}deg"></i>`;
        });
}).join("");

const effects = [
    ["split", "분할 화면", "네 칸이 어긋나다 하나로 맞춰집니다.", 0.3, "네 칸으로 나뉜 화이트 유니폼 사진", split],
    ["depth", "글자 사이의 인물", "앞뒤 글자 사이로 티셔츠가 지나갑니다.", 0.35, "글자 사이에 선 흰 티셔츠의 뒷모습",
        `<b class="back-text">DRESS EASY<br>EVERYDAY</b><img src="images/back.webp" alt="" loading="lazy"><b class="front-text">PLAY HARD</b>`],
    ["glass", "유리 파편", "조각난 화면 뒤에 로고가 남습니다.", 0.28, "유리처럼 조각나는 단체 사진과 스트로커스 로고",
        `<img src="images/logo.webp" alt="" loading="lazy">${shards}`],
];
$("flips").innerHTML = effects
    .map(([key, name, text, start, alt, inside]) => `
        <div class="flip">
            <div class="stage ${key}" role="img" aria-label="${alt}" style="--p:${start}">${inside}</div>
            <div><h3>${name}</h3>${text}<input type="range" class="form-range" min="0" max="1" step="0.005" value="${start}" aria-label="${name} 움직이기"></div>
        </div>`)
    .join("");
document.querySelectorAll(".flip").forEach((flip) => {
    const range = flip.querySelector("input");
    const stage = flip.querySelector(".stage");
    const show = () => stage.style.setProperty("--p", range.value);
    range.addEventListener("input", show);
    // 컴퓨터에서는 사진 위로 마우스를 움직여도 따라옵니다
    stage.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const box = stage.getBoundingClientRect();
        range.value = (e.clientX - box.left) / box.width;
        show();
    });
});

// ========== 색 ==========
$("colors").innerHTML = [
    ["Court Black", "#0B0A0A", "#fff"],
    ["Court Burgundy", "#642226", "#fff"],
    ["Smash Red", "#C72C42", "#fff"],
    ["Life Lime", "#BFCA47", "#0B0A0A"],
    ["Daily Beige", "#BCAB97", "#0B0A0A"],
].map(([name, code, ink]) => `<div style="background:${code};color:${ink}"><b>${name}</b>${code}</div>`).join("");

// ========== PC에서 줄을 바꿀 수 있게 문장을 나눠 둡니다 ==========
document.querySelectorAll("p:not([id]), dd, .accordion-body").forEach((p) => {
    if (p.children.length) return;
    const list = p.textContent.trim().replace(/\s+/g, " ").replace(/([.?!]) /g, "$1\n").split("\n");
    if (list.length < 2) return;
    p.replaceChildren(...list.flatMap((text) => {
        const line = document.createElement("span");
        line.className = "sentence";
        line.textContent = text;
        return [line, " "];
    }));
});

// ========== 결과 영상: 보이면 자동 재생, 벗어나면 멈춤 ==========
let touched = -9999; // 보는 사람이 마지막으로 누른 때
["pointerdown", "keydown"].forEach((type) => addEventListener(type, () => (touched = performance.now()), true));
document.querySelectorAll("video[data-auto]").forEach((film) => {
    let byHand = false; // 직접 멈춘 영상은 다시 틀지 않습니다
    film.muted = true;
    new IntersectionObserver(([box]) => {
        if (!box.isIntersecting) film.pause();
        else if (!byHand) film.play().catch(() => {});
    }, { threshold: 0.35 }).observe(film);
    film.addEventListener("pause", () => (byHand = performance.now() - touched < 800));
    film.addEventListener("play", () => (byHand = false));

    const sound = film.parentElement.querySelector(".sound");
    if (!sound) return;
    const label = () => (sound.innerHTML = film.muted
        ? '<i class="bi bi-volume-mute" aria-hidden="true"></i> 소리 켜기'
        : '<i class="bi bi-volume-up" aria-hidden="true"></i> 소리 끄기');
    sound.addEventListener("click", () => {
        film.muted = !film.muted;
        if (film.paused) film.play().catch(() => {});
    });
    film.addEventListener("volumechange", label);
    label();
});

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ========== 기획서: 펼치면 기획서로, 접으면 버튼이 있던 곳으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => {
    if (!calm) $("film").style.setProperty("--grow", 1); // 다 커진 영상을 기준으로 자리를 잽니다
    $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
});
$("brief").addEventListener("hidden.bs.collapse", () => document.querySelector(".hero .brief-btn").scrollIntoView({ behavior: "instant", block: "center" }));

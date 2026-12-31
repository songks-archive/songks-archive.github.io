// 오늘 한끼 소개 페이지
const $ = (id) => document.getElementById(id);

// ========== 앱 화면 ==========
// spots: [왼쪽 %, 위 %, 너비 %, 높이 %, 갈 화면, 이름]  (화면 그림에서 누를 수 있는 자리)
// size: 그림의 실제 크기, tab: 아래 메뉴가 있는 화면
const screens = {
    start: { name: "시작", text: "고민하는 호랑이가 먼저 말을 겁니다.", size: [780, 1760], spots: [[6, 78, 88, 6.5, "home", "시작하기"]] },
    home: { name: "홈", text: "제철 음식과 저장한 맛집을 먼저 보여 줍니다.", size: [780, 2114], tab: 1, spots: [[6, 24, 89, 15.5, "mood", "지금 이 메뉴 어떠세요"]] },
    mood: {
        name: "상황 선택",
        text: "네 가지 중 하나만 고르고 다음으로 넘어갑니다.",
        size: [780, 1760],
        spots: [
            [9, 48.6, 82, 6.6, "", "칼로리 상관없어요"],
            [9, 57.8, 82, 6.6, "", "건강하게 먹고 싶어요"],
            [9, 67, 82, 6.6, "", "간단한 한끼 하고싶어요"],
            [9, 76.2, 82, 6.6, "", "데이트 중이에요"],
            [6, 89.3, 88, 6.4, "pick", "다음으로"],
            [2, 6, 14, 6, "home", "뒤로"],
        ],
    },
    pick: { name: "메뉴 추천", text: "한 번에 하나씩, 사진을 크게 봅니다. 사진을 누르면 레시피로 갑니다.", size: [780, 1846], tab: 1, spots: [[6, 24, 88, 47, "recipe", "물회 레시피 보기"], [6, 80, 43, 7.5, "mood", "다시 추천"], [52, 80, 43, 7.5, "shop", "맛집추천"], [2, 6, 14, 6, "mood", "뒤로"]] },
    recipe: { name: "만들어 먹기", text: "다섯 단계로 줄인 레시피입니다.", size: [780, 1892], tab: 1, spots: [[6, 84, 88, 6, "my", "저장하기"]] },
    shop: { name: "나가서 먹기", text: "가까운 맛집의 영업 시간과 거리를 바로 봅니다.", size: [780, 1896], tab: 1, spots: [[6, 84, 88, 6, "my", "담기"]] },
    my: { name: "마이", label: "설정", text: "저장한 맛집과 기록이 차곡차곡 쌓입니다.", size: [780, 1760], tab: 1, spots: [] },
};
const page = $("page");

function show(id) {
    const s = screens[id];
    // 아래 메뉴는 따로 붙이므로 그림에서는 메뉴 위까지만 보이게 자릅니다
    const cut = s.tab ? 170 : 0;
    page.innerHTML =
        `<div style="aspect-ratio:${s.size[0]} / ${s.size[1] - cut};overflow:hidden"><img src="images/${id}.webp" width="${s.size[0]}" height="${s.size[1]}" alt="오늘 한끼 ${s.name} 화면"></div>` +
        s.spots
            .map(([x, y, w, h, to, name]) => {
                const k = s.size[1] / (s.size[1] - cut);
                return `<button type="button" class="spot" data-to="${to}" aria-label="${name}" style="left:${x}%;top:${y * k}%;width:${w}%;height:${h * k}%"></button>`;
            })
            .join("");
    $("tab").innerHTML = s.tab
        ? `<img src="images/cnav.webp" width="780" height="170" alt="">` +
          [["home", "홈"], ["mood", "추천"], ["", ""], ["my", "마이"]].map(([to, name], i) => (to ? `<button type="button" class="spot" data-to="${to}" aria-label="${name}" style="left:${i * 25}%;top:0;width:25%;height:100%"></button>` : "")).join("")
        : "";
    $("screen").classList.toggle("end", !s.tab);
    $("screen").scrollTop = 0;
    page.classList.remove("in");
    void page.offsetWidth; // 움직임을 처음부터 다시 시작
    page.classList.add("in");
    $("nowName").textContent = s.label ?? s.name; // label: 앱 밖에서 부르는 이름
    $("nowText").textContent = s.text;
    [...$("path").children].forEach((b) => b.classList.toggle("on", b.dataset.to === id));
}

$("path").innerHTML = Object.entries(screens).map(([id, s]) => `<button type="button" data-to="${id}">${s.label ?? s.name}</button>`).join("");
$("path").addEventListener("click", (e) => e.target.dataset.to && show(e.target.dataset.to));

document.querySelector(".phone").addEventListener("click", (e) => {
    const btn = e.target.closest(".spot");
    if (!btn) return;
    if (btn.dataset.to) return show(btn.dataset.to);
    page.querySelectorAll(".picked").forEach((b) => b.classList.remove("picked"));
    btn.classList.add("picked");
});
$("hint").addEventListener("click", () => {
    const on = document.querySelector(".phone").classList.toggle("show");
    $("hint").textContent = on ? "표시 끄기" : "누를 곳 보기";
});
show("start");
// 화면이 바로 바뀌도록 그림을 미리 받아 둡니다
Object.keys(screens).forEach((id) => (new Image().src = `images/${id}.webp`));

// ========== 호랑이 ==========
const faces = [
    ["think", "오늘 뭐 먹지…"],
    ["smile", "이거 좋겠다!"],
    ["cook", "내가 만들어 볼게"],
];
let mood = 0;
function showFace() {
    $("faceImg").src = `images/${faces[mood][0]}.webp`;
    $("say").textContent = faces[mood][1];
}
$("face").addEventListener("click", () => {
    mood = (mood + 1) % faces.length;
    showFace();
});
showFace();

// ========== 색 ==========
$("dots").innerHTML = [
    ["#FD7D36", "단추, 아래 메뉴"],
    ["#F5A373", "태그"],
    ["#FEF4ED", "화면 바탕"],
    ["#D48159", "하트, 더보기"],
    ["#FBCA04", "평점"],
]
    .map(([code, use]) => `<div><i style="background:${code}"></i><span><b>${code}</b><br>${use}</span></div>`)
    .join("");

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

// ========== 기획 카드: 휴대폰에서만 스와이프로 넘깁니다 ==========
const small = matchMedia("(max-width: 767.98px)");
let cards;
function setCards() {
    cards?.destroy();
    cards = small.matches
        ? new Swiper("#less", {
            slidesPerView: "auto",
            centeredSlides: true,
            spaceBetween: 14,
            longSwipesRatio: 0.2, // 조금만 밀어도 넘어갑니다
            grabCursor: true,
            keyboard: { enabled: true },
            pagination: { el: "#less .swiper-pagination", clickable: true },
        })
        : null;
}
small.addEventListener("change", setCards);
setCards();

// ========== 앱 기획서: 펼치면 기획서로, 접으면 맨 위로 ==========
$("brief").addEventListener("shown.bs.collapse", () => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
});
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

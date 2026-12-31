// 체스판 첫 페이지
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const board = document.getElementById("board");
const works = document.getElementById("works");
const fieldButtons = [...document.querySelectorAll("#fields button")];

// 작업 목록에 어울리는 사진입니다. 적지 않은 작업은 js/works.js 의 대표 이미지를 씁니다
// ["파일", "사진에서 보여 줄 가로 위치", "바탕색(적으면 사진을 자르지 않고 다 보여 주고, 남는 자리를 이 색으로 채웁니다)"]
const PHOTO = {
    hanip: ["chess/thumb_hanip", "62%"],
    soleil: ["chess/gelato", "50%"],
    character: ["chess/friends_group", "50%"],
    always: ["chess/always_photo", "50%"],
    tainan: ["chess/thumb_tainan", "15%"],
    book: ["chess/thumb_book", "50%"],
    samsung: ["chess/samsung_full", "85%"],
    kombucha: ["chess/kombucha_center", "50%"],
    hankki: ["chess/hankki_wide", "50%"],
    tteok: ["chess/tteok", "50%", "#3e2c27"],
    "hanip-web": ["chess/hanip_web", "50%", "#ebdec9"],
    daesung: ["chess/v_daesung", "68%"],
    strokus: ["chess/v_strokus", "50%"],
    drg: ["chess/v_drg", "50%"],
    "hanip-film": ["chess/v_jam", "50%"],
    cinema: ["chess/v_cinema", "50%"],
    coffee: ["chess/thumb_coffee", "50%"],
    keirin: ["chess/v_keirin", "50%"],
    centum: ["chess/thumb_centum", "50%"],
};

// 분야마다 보여 줄 작품과 차례 (적지 않은 분야는 works.js 그대로)
const ORDER = {
    // 처음에 보이는 전체 목록: 한 줄이 화면의 한 줄(세 개)입니다. 차례를 바꾸면 화면도 바뀝니다
    all: ["hanip", "soleil", "always",      // 브랜딩
        "tainan", "kombucha", "samsung",    // 카드뉴스. samsung 자리에 새 카드뉴스를 넣으면 됩니다
        "daesung", "keirin", "character",   // 캐릭터가 나오는 작업
        "strokus", "drg", "hanip-film",     // 영상
        "cinema", "coffee", "centum",
        "book", "tteok",                    // 그래픽
        "hankki", "hanip-web"],             // 앱과 웹
    branding: ["hanip", "soleil", "always", "character"],
    video: ["daesung", "strokus", "drg", "hanip-film", "cinema", "coffee", "keirin", "centum"],
    graphic: ["tainan", "book", "kombucha", "samsung", "tteok"],
    uiux: ["hankki", "hanip-web"], // 앱과 웹을 한 분야로 보여 줍니다
};

// ========== 작업 목록 그리기 ==========
function drawBoard(field) {
    const order = ORDER[field];
    const list = WORKS.filter((work) => (order ? order.includes(work.id) : work.th === field));
    if (order) list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

    board.innerHTML = list.map((work) => {
        const [photo, spot, back] = PHOTO[work.id] || [work.t, "50%"];
        return `
            <a class="work" href="${work.link}">
                <span class="photo"${back ? ` style="background: ${back}"` : ""}>
                    <img src="images/${photo}.webp" style="object-position: ${spot} 50%${back ? "; object-fit: contain" : ""}" alt="">
                </span>
                <span class="name"><b>${work.n}</b><small>${work.s}</small></span>
            </a>`;
    }).join("");

    fieldButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.field === field));
    if (calm) return;
    // 사진이 아래에서 위로 차례로 열립니다
    [...board.querySelectorAll(".photo")].forEach((photo, i) => {
        photo.animate(
            [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }],
            { duration: 700, delay: Math.min(i, 4) * 90, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "backwards" }
        );
    });
}

// ========== 누르기 ==========
fieldButtons.forEach((button) => {
    button.addEventListener("click", () => {
        drawBoard(button.dataset.field);
        history.replaceState(null, "", "#" + button.dataset.field);
        works.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    });
});

// 소개 페이지에서 돌아오면 보던 분야를 다시 엽니다
const saved = location.hash.slice(1).replace(/^web$/, "uiux"); // 예전 웹 주소도 앱·웹으로 엽니다
const known = fieldButtons.some((button) => button.dataset.field === saved);
drawBoard(known ? saved : "all");
if (known) addEventListener("load", () => works.scrollIntoView({ behavior: "auto" }));

// ========== 맨 위로 ==========
const toTop = document.getElementById("toTop");
const fields = document.getElementById("fields");
addEventListener("scroll", () => {
    toTop.classList.toggle("on", scrollY > innerHeight * .8);
    fields.classList.toggle("stuck", works.getBoundingClientRect().top < 4);
}, { passive: true });
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));

// ========== 연락처: 컴퓨터에서는 누르면 복사, 휴대폰에서는 메일 앱이 열립니다. 카카오톡은 어디서나 복사합니다 ==========
document.querySelectorAll(".contact [data-copy]").forEach((link) => {
    const text = link.querySelector("span");
    link.addEventListener("click", async (event) => {
        const opens = link.href && !matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (opens || !navigator.clipboard) return;
        event.preventDefault();
        try {
            await navigator.clipboard.writeText(link.dataset.copy);
            text.textContent = "복사했습니다";
            setTimeout(() => (text.textContent = link.dataset.copy), 1400);
        } catch {
            if (link.href) location.href = link.href; // 복사가 막히면 원래대로 엽니다
        }
    });
});

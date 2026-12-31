// 한입조선 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // 움직임을 줄인 화면
const icon = (name) => `<i class="bi bi-${name}" aria-hidden="true"></i>`;

// ========== 첫 화면 영상: 첫 장면이 나타나고 1초 뒤에 재생 ==========
{
    const film = $("heroFilm");
    const frame = film.parentElement;
    let wait;
    let stopped = calm; // 보는 사람이 직접 멈췄는지

    const showPlay = () => ($("playBtn").innerHTML = film.paused ? icon("play-fill") + " 영상 재생하기" : icon("pause-fill") + " 영상 멈추기");
    const showSound = () => ($("soundBtn").innerHTML = film.muted ? icon("volume-up-fill") + " 소리 켜기" : icon("volume-mute-fill") + " 소리 끄기");
    const play = () => film.play().catch(showPlay);

    function begin() {
        clearTimeout(wait);
        film.pause();
        film.currentTime = 0;
        frame.classList.add("go");
        wait = setTimeout(() => {
            stopped = false;
            if (frame.getBoundingClientRect().bottom > 0) play();
        }, 1000);
    }

    film.addEventListener("play", showPlay);
    film.addEventListener("pause", showPlay);
    film.addEventListener("volumechange", showSound);
    showPlay();
    showSound();

    if (calm) frame.classList.add("go");
    else begin();

    $("againBtn").addEventListener("click", begin);
    $("playBtn").addEventListener("click", () => {
        clearTimeout(wait);
        stopped = !film.paused;
        if (stopped) film.pause();
        else play();
    });
    $("soundBtn").addEventListener("click", () => {
        film.muted = !film.muted;
        film.volume = 0.7;
        if (!film.muted && film.paused) {
            clearTimeout(wait);
            stopped = false;
            play();
        }
    });

    // 화면에서 벗어나면 멈추고, 돌아오면 이어서 재생합니다
    let first = true;
    new IntersectionObserver(([box]) => {
        if (first) first = false;
        else if (!box.isIntersecting) film.pause();
        else if (!stopped) play();
    }, { threshold: 0.1 }).observe(film);
}

// ========== 브랜드 색: 누르면 색상 코드 복사 ==========
{
    const colors = [
        ["Deep Navy", "#1C243A", "#F6F1E5"],
        ["Ivory", "#F6F1E5", "#1C243A"],
        ["Seal Red", "#B23428", "#FFFFFF"],
    ];

    $("colors").innerHTML = colors.map(([name, back, text]) => `
        <button type="button" data-code="${back}" style="background:${back};color:${text}" aria-label="${name} ${back} 복사하기">
            <svg viewBox="0 0 278 278" aria-hidden="true"><use href="#sym"/></svg>
            <span><b>${name}</b>${back} ${icon("copy")}</span>
        </button>`).join("");

    $("colors").addEventListener("click", async (e) => {
        const button = e.target.closest("button");
        if (!button) return;
        const code = button.dataset.code;
        let message = code;
        try {
            await navigator.clipboard.writeText(code);
            message = code + " 복사했습니다";
        } catch { /* 복사할 수 없는 브라우저에서는 코드만 보여 줍니다 */ }
        $("toast").firstElementChild.textContent = message;
        bootstrap.Toast.getOrCreateInstance($("toast")).show();
    });
}

// ========== 선물 상자: 색을 누르면 사진이 바뀝니다 ==========
{
    const buttons = [...$("box").querySelectorAll("button")];
    const photos = [...$("box").querySelectorAll(".box-photos img")];

    function pick(now) {
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === now));
        photos.forEach((photo, i) => {
            photo.classList.toggle("on", i === now);
            photo.setAttribute("aria-hidden", i !== now);
        });
    }
    buttons.forEach((button, i) => button.addEventListener("click", () => pick(i)));
    pick(0);
}

// ========== 광고 영상: 만드는 과정 펼치기, 다섯 장면 고르기 ==========
{
    const button = $("makingBtn");
    const change = (open) => {
        button.querySelector("i").className = open ? "bi bi-dash-lg" : "bi bi-plus-lg";
        button.querySelector("span").textContent = open ? "만드는 과정 접기" : "만드는 과정 펼쳐 보기";
    };
    $("making").addEventListener("show.bs.collapse", () => change(true));
    $("making").addEventListener("hide.bs.collapse", () => change(false));

    const shots = [
        ["0~4초", "간판에서 내려오기", "크레인처럼 높은 곳에서 로고를 비추고 손님에게 내려옵니다.", "한입조선 간판과 매장 외벽"],
        ["4~8초", "한 바퀴 돌기", "튜브를 고르는 손님 곁을 돌다가 초점을 로고로 옮깁니다.", "로고가 찍힌 튜브를 든 손님"],
        ["8~11초", "천천히 다가가기", "나무 계산대를 넘어 상자를 건네받는 손으로 다가갑니다.", "남색 상자를 건네받는 손님"],
        ["11~17초", "옆으로 따라가기", "해 질 녘 광안리에서 다리를 배경으로 옆으로 움직입니다.", "광안대교가 보이는 바닷가 피크닉"],
        ["17~20초", "로고에서 물러나기", "튜브의 로고에서 시작해 반짝이는 바다까지 보여 줍니다.", "돗자리 위에 세운 튜브"],
    ];
    $("shotPhoto").innerHTML = shots.map((shot, i) => `<img src="images/shot${i + 1}.webp" alt="${shot[3]}" loading="lazy">`).join("");
    $("shotList").innerHTML = shots.map((shot) => `<button type="button"><time>${shot[0]}</time><b>${shot[1]}</b><small>${shot[2]}</small></button>`).join("");

    const list = [...$("shotList").children];
    const photos = [...$("shotPhoto").children];
    function pick(now) {
        list.forEach((item, i) => {
            item.classList.toggle("on", i === now);
            item.setAttribute("aria-pressed", i === now);
        });
        photos.forEach((photo, i) => {
            photo.classList.toggle("on", i === now);
            photo.setAttribute("aria-hidden", i !== now);
        });
    }
    list.forEach((item, i) => item.addEventListener("click", () => pick(i)));
    pick(0);
}

// ========== 결과 영상: 보이면 소리 없이 자동 재생, 벗어나면 멈춤 ==========
{
    let touched = -9999; // 보는 사람이 마지막으로 누른 때
    ["pointerdown", "keydown"].forEach((type) => addEventListener(type, () => (touched = performance.now()), true));

    document.querySelectorAll("video[data-auto]").forEach((film) => {
        let byHand = false; // 직접 멈춘 영상은 다시 틀지 않습니다
        film.muted = true;
        if (calm) film.controls = true;
        else new IntersectionObserver(([box]) => {
            if (!box.isIntersecting) film.pause();
            else if (!byHand) film.play().catch(() => {});
        }, { threshold: 0.35 }).observe(film);
        film.addEventListener("pause", () => (byHand = film.controls && performance.now() - touched < 800));
        film.addEventListener("play", () => (byHand = false));

        const sound = film.parentElement.querySelector(".sound");
        if (!sound) return;
        const label = () => (sound.innerHTML = film.muted ? icon("volume-up-fill") + " 소리 켜기" : icon("volume-mute-fill") + " 소리 끄기");
        sound.addEventListener("click", () => {
            film.muted = !film.muted;
            if (film.paused) film.play().catch(() => {});
        });
        film.addEventListener("volumechange", label);
        label();
    });
}

// ========== 스크롤과 마우스에 반응하는 움직임 ==========
if (!calm) {
    document.documentElement.classList.add("moving");

    // 화면에 들어오면 나타납니다
    const see = new IntersectionObserver((boxes) => boxes.forEach((box) => {
        if (box.isIntersecting) box.target.classList.add("in");
    }), { threshold: 0.05 });
    document.querySelectorAll(".rise").forEach((el) => see.observe(el));

    // 첫 화면 뒤의 심볼이 마우스를 따라 움직입니다
    const hero = $("top");
    hero.addEventListener("pointermove", (e) => {
        hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
        hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    });

    const slow = [...document.querySelectorAll(".slow")];
    const symbol = $("bigSymbol");
    const limit = (value, low, high) => Math.min(high, Math.max(low, value));
    let waiting = false;

    function move() {
        waiting = false;
        // 화면 가득 사진은 조금 천천히 따라옵니다
        slow.forEach((photo) => {
            const box = photo.parentElement.getBoundingClientRect();
            const middle = (box.top + box.height / 2 - innerHeight / 2) / ((innerHeight + box.height) / 2);
            photo.style.setProperty("--v", limit(middle, -1, 1).toFixed(3));
        });
        // 심볼은 내려온 만큼 그려집니다
        const top = symbol.parentElement.getBoundingClientRect().top;
        symbol.style.setProperty("--q", limit((innerHeight * 0.95 - top) / (innerHeight * 0.6), 0, 1).toFixed(3));
    }
    addEventListener("scroll", () => {
        if (!waiting) requestAnimationFrame(move);
        waiting = true;
    }, { passive: true });
    addEventListener("resize", move);
    move();
}

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));

// ========== PC에서 줄을 바꿀 수 있게 문장을 나눠 둡니다 ==========
document.querySelectorAll("main p, main dd").forEach((p) => {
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

// ========== 기획서: 펼치면 기획서로, 접으면 첫 화면으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));

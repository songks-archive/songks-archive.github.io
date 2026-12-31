// 첫 화면: 분야마다 작품 하나씩 자동으로 넘어갑니다. 영상은 다가가며, 이미지는 창문이 열리듯 바뀝니다
{
    const slides = [...document.querySelectorAll("#slides .slide")];
    const name = document.getElementById("nowName");
    const pause = document.getElementById("pause");
    const bar = document.getElementById("fields");
    const lines = slides.map((slide) => bar.querySelector(`[data-field="${slide.dataset.field}"] .time`));
    let now = -1;        // 지금 보이는 칸
    let line = null;     // 분홍 선의 움직임. 끝까지 차면 다음 작품으로 넘어갑니다
    let stopped = false; // 방문자가 멈춤 단추를 눌렀는지
    let away = false;    // 화면을 내려 첫 화면이 안 보이는지

    // 밝은 작품(data-bright)이면 글자를 진한 색으로 바꿉니다
    function tint(slide) {
        const bright = "bright" in slide.dataset;
        document.getElementById("home").classList.toggle("bright", bright);
        bar.classList.toggle("bright", bright);
    }

    // 천천히 시작해 천천히 멈추는 움직임 (0에서 1까지)
    const smooth = (p) => (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

    // 작품이 바뀌는 효과 두 가지. index.html 의 data-move 에 이름을 적습니다
    // time: 걸리는 시간(1000분의 1초), tint: 글자색이 바뀌는 때, draw: p(0에서 1)에 맞춰 그리기
    const moves = {
        // 영상: 앞 작품이 다가오면서 다음 작품이 부드럽게 겹쳐집니다
        zoom: { time: 1100, tint: .4, draw(p, next, old) {
            next.style.opacity = smooth(p);
            next.firstElementChild.style.scale = 1 + .12 * (1 - p) ** 3;
            old.style.scale = 1 + .12 * p ** 2;
        } },
        // 이미지: 가운데 작은 창이 화면 전체로 넓어집니다
        open: { time: 1250, tint: .62, draw(p, next) {
            const small = 1 - smooth(Math.min(p / .45, 1)), wide = 1 - smooth(Math.max((p - .35) / .65, 0));
            next.style.clipPath = `inset(${24 * wide + 26 * small}% ${30 * wide + 8 * small}%)`;
            next.firstElementChild.style.scale = 1 + .25 * wide;
        } },
    };

    function change(old, next, done) {
        const move = moves[next.dataset.move];
        const start = performance.now();

        function step(time) {
            const p = Math.min(Math.max((time - start) / move.time, 0), 1);
            move.draw(p, next, old);
            if (p >= move.tint) tint(next);
            if (p < 1) return requestAnimationFrame(step);
            next.style.clipPath = next.style.opacity = next.firstElementChild.style.scale = old.style.scale = "";
            done();
        }
        step(start);
    }

    function show(i) {
        const old = slides[now];
        const next = slides[i];
        now = i;
        next.classList.add("live");
        name.textContent = next.dataset.name;
        name.href = next.dataset.link;

        const video = next.querySelector("video");
        if (video) {
            video.currentTime = 0;
            video.ready = !video.dataset.wait;
            // 기다리는 시간도 움직임으로 만들어, 멈춤 단추를 누르면 함께 멈춥니다
            if (!video.ready) {
                video.animate([], { duration: video.dataset.wait * 1000 }).onfinish = () => {
                    video.ready = true;
                    run();
                };
            }
        }

        if (old) {
            next.classList.add("next");
            change(old, next, () => {
                old.classList.remove("on", "live");
                next.classList.replace("next", "on");
            });
        }

        line?.cancel();
        line = lines[i].animate(
            [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
            { duration: next.dataset.time * 1000, fill: "forwards" }
        );
        line.onfinish = () => show((i + 1) % slides.length);
        run();
    }

    // 멈춤 단추를 눌렀거나 첫 화면이 안 보이면 멈추고, 아니면 이어 갑니다
    function run() {
        const go = !stopped && !away && !document.hidden;
        const video = slides[now].querySelector("video");
        [line, ...slides[now].getAnimations({ subtree: true })].forEach((motion) => {
            if (motion.playState !== "finished") go ? motion.play() : motion.pause();
        });
        if (video?.ready && !video.ended) go ? video.play().catch(() => {}) : video.pause();
    }

    pause.addEventListener("click", () => {
        stopped = !stopped;
        pause.setAttribute("aria-label", stopped ? "자동 넘김 다시 시작" : "자동 넘김 멈추기");
        pause.firstElementChild.className = stopped ? "bi bi-play-fill" : "bi bi-pause-fill";
        run();
    });

    // 움직임을 줄이도록 설정한 기기에서는 첫 작품만 보여 줍니다
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        bar.classList.add("playing");
        show(0);
        document.addEventListener("visibilitychange", run);
        new IntersectionObserver(([entry]) => {
            away = !entry.isIntersecting;
            run();
        }, { rootMargin: "-80px" }).observe(document.getElementById("home"));
    }
}

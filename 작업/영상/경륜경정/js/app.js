// 움직임 줄이기를 켠 사람인지 확인
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== 1. AOS: 스크롤하면 나타나는 효과 =====
AOS.init({
    duration: 800,
    once: true,
    disable: calm
});


// ===== 2. 첫 화면: 전등 불빛 =====
const home = document.querySelector('#home');
let mouseX = null;      // 마우스가 들어오기 전에는 null
let mouseY = null;
let lightX = 68;        // 지금 불빛 위치(%)
let lightY = 40;

home.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    const box = home.getBoundingClientRect();
    mouseX = (e.clientX - box.left) / box.width * 100;
    mouseY = (e.clientY - box.top) / box.height * 100;
});

home.addEventListener('pointerleave', function () {
    mouseX = null;
});

function moveLight(time) {
    const phone = window.innerWidth < 768;
    // 마우스가 없으면 전등처럼 좌우로 흔들립니다
    let goX = (phone ? 50 : 70) + Math.sin(time / 1300) * 9;
    let goY = phone ? 32 : 42;

    if (mouseX !== null) {
        goX = mouseX;
        goY = mouseY;
    }

    // 목표 위치까지 조금씩 따라갑니다
    lightX += (goX - lightX) * 0.08;
    lightY += (goY - lightY) * 0.08;
    home.style.setProperty('--x', lightX + '%');
    home.style.setProperty('--y', lightY + '%');

    if (homeVisible) requestAnimationFrame(moveLight);
}

// 첫 화면이 보일 때만 움직입니다
let homeVisible = false;
if (!calm) {
    new IntersectionObserver(function (entries) {
        const now = entries[0].isIntersecting;
        if (now && !homeVisible) requestAnimationFrame(moveLight);
        homeVisible = now;
    }).observe(home);
}


// ===== 3. 영상: 장면 누르면 이동 =====
const video = document.querySelector('#mainVideo');
const scenes = document.querySelectorAll('.scene');
const playHead = document.querySelector('#playHead');

function waitVideo() {
    if (video.readyState > 0) return Promise.resolve();
    return new Promise(function (done) {
        video.addEventListener('loadedmetadata', done, { once: true });
    });
}

async function goScene(time) {
    await waitVideo();

    // 구간 이동이 안 되는 서버에서는 영상을 통째로 받아서 이동합니다
    const end = video.seekable.length ? video.seekable.end(0) : 0;
    if (end < time) {
        const file = await fetch('../../../video/keirin.mp4');
        video.src = URL.createObjectURL(await file.blob());
        await waitVideo();
    }

    video.currentTime = time;
    video.play();
}

scenes.forEach(function (scene) {
    scene.addEventListener('click', function () {
        goScene(Number(scene.dataset.time) + 0.05).catch(function () {});
        // 휴대폰에서는 영상이 위에 있으므로 영상 자리로 올라갑니다
        if (window.innerWidth < 992) video.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    });
});

video.addEventListener('timeupdate', function () {
    let now = 0;
    scenes.forEach(function (scene, i) {
        if (video.currentTime >= Number(scene.dataset.time)) now = i;
    });
    scenes.forEach(function (scene, i) {
        scene.classList.toggle('on', i === now);
    });
    playHead.style.left = (video.currentTime / (video.duration || 60) * 100) + '%';
});


// ===== 4. 기획: 스크롤한 만큼 시계가 돕니다 =====
const plan = document.querySelector('#plan');
const hourHand = document.querySelector('#hourHand');
const minuteHand = document.querySelector('#minuteHand');
const lostTime = document.querySelector('#lostTime');

function turnClock() {
    const box = plan.getBoundingClientRect();
    // 구역이 보이기 시작하면 0, 끝나갈 때 1
    let rate = (window.innerHeight * 0.8 - box.top) / (box.height * 0.85);
    rate = Math.min(1, Math.max(0, rate));
    if (calm) rate = 1;

    const minutes = Math.round(rate * 180);       // 3시간 = 180분
    hourHand.setAttribute('transform', 'rotate(' + minutes / 2 + ' 100 100)');
    minuteHand.setAttribute('transform', 'rotate(' + rate * 1080 + ' 100 100)');
    lostTime.textContent = Math.floor(minutes / 60) + '시간 ' + String(minutes % 60).padStart(2, '0') + '분';
}


// ===== 5. 전후 비교 손잡이 =====
document.querySelectorAll('.compare input').forEach(function (input) {
    input.addEventListener('input', function () {
        input.parentElement.style.setProperty('--p', input.value + '%');
    });
});


// ===== 6. 스토리보드 모달: 누른 그림을 모달에 넣기 =====
const boardModal = document.querySelector('#boardModal');
boardModal.addEventListener('show.bs.modal', function (e) {
    const button = e.relatedTarget;
    document.querySelector('#boardImg').src = button.dataset.img;
    document.querySelector('#boardImg').alt = '스토리보드 ' + button.dataset.title;
    document.querySelector('#boardTitle').textContent = button.dataset.title;
});


// ===== 7. 수칙 숫자 올라가기, 자막 영상 재생 =====
function countUp(el) {
    const to = Number(el.dataset.to);
    let n = 0;
    el.textContent = n;
    const timer = setInterval(function () {
        n++;
        el.textContent = n;
        if (n >= to) clearInterval(timer);
    }, 320);
}

if (!calm) {
    const countWatch = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            countUp(entry.target);
            countWatch.unobserve(entry.target);
        });
    }, { threshold: 1 });
    document.querySelectorAll('.count').forEach(function (el) { countWatch.observe(el); });

    const videoWatch = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) entry.target.play().catch(function () {});
            else entry.target.pause();
        });
    }, { threshold: 0.4 });
    document.querySelectorAll('.caption-video').forEach(function (el) { videoWatch.observe(el); });
} else {
    document.querySelectorAll('.caption-video').forEach(function (el) { el.controls = true; });
}


// ===== 8. 색상 코드 복사 =====
const copyToast = document.querySelector('#copyToast');
document.querySelectorAll('.color').forEach(function (button) {
    button.addEventListener('click', async function () {
        let message = button.dataset.color;
        try {
            await navigator.clipboard.writeText(button.dataset.color);
            message += ' 복사했습니다';
        } catch (error) { /* 복사가 막힌 곳에서는 코드만 보여 줍니다 */ }
        copyToast.querySelector('.toast-body').textContent = message;
        bootstrap.Toast.getOrCreateInstance(copyToast).show();
    });
});


// ===== 9. 맨 위로 버튼 =====
const topBtn = document.querySelector('#topBtn');
topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
});


// ===== 10. 스크롤할 때 한꺼번에 처리 =====
function onScroll() {
    turnClock();
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();


{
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
}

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


// ===== 기획서: 펼치면 기획서로, 접으면 첫 화면으로 =====
const brief = document.querySelector('#brief');
brief.addEventListener('shown.bs.collapse', function () {
    brief.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
brief.addEventListener('hidden.bs.collapse', function () {
    window.scrollTo({ top: 0, behavior: 'instant' });
});

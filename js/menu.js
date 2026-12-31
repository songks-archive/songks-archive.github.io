// 모든 작업 페이지가 함께 쓰는 오른쪽 아래 메뉴
{
    const menu = document.querySelector(".pm");
    const button = menu.querySelector(".pm-now");
    const links = [...menu.querySelectorAll('nav a[href^="#"]')];
    const parts = links.map((link) => document.querySelector(link.hash));
    const page = menu.querySelector('nav a[aria-current="page"]'); // 캐릭터 페이지: 지금 보는 친구
    const label = button.firstElementChild.textContent;
    const intro = document.querySelector(menu.dataset.after); // 여기를 지나면 메뉴가 나타납니다

    // 휴대폰과 태블릿: 버튼을 누르면 목록을 펼치고 접습니다
    function open(yes) {
        menu.classList.toggle("pm-open", yes);
        button.setAttribute("aria-expanded", yes);
        button.querySelector(".bi").className = yes ? "bi bi-x-lg" : "bi bi-list";
    }
    button.addEventListener("click", () => open(!menu.classList.contains("pm-open")));
    menu.querySelector("nav").addEventListener("click", (e) => e.target.closest("a") && open(false));
    document.addEventListener("click", (e) => !menu.contains(e.target) && open(false));
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape" || !menu.classList.contains("pm-open")) return;
        open(false);
        button.focus();
    });

    // 지금 보는 부분을 메뉴에 표시합니다
    let waiting = false;
    function mark() {
        waiting = false;
        const hide = intro.getBoundingClientRect().bottom > innerHeight * 0.5;
        menu.classList.toggle("pm-hide", hide);
        if (hide) open(false);
        if (!links.length) return;
        const line = innerHeight * 0.3;
        let now = -1;
        parts.forEach((part, i) => {
            if (part.getBoundingClientRect().top <= line) now = i;
        });
        links.forEach((link, i) => {
            link.classList.toggle("pm-on", i === now);
            if (i === now) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
        });
        if (page) page.classList.toggle("pm-on", now < 0);
        button.firstElementChild.textContent = now < 0 ? label : links[now].textContent;
    }
    function ask() {
        if (!waiting) requestAnimationFrame(mark);
        waiting = true;
    }
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    addEventListener("load", ask);
    mark();

    // 휴대폰 헤더: 지금 분야가 보이도록 옆으로 옮겨 둡니다
    const here = document.querySelector(".sh a[aria-current]");
    if (here) here.closest("nav").scrollLeft = here.offsetLeft - 60;
}

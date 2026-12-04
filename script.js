// Đồng hồ đếm giây dạng lật: thẻ trên = phút, thẻ dưới = giây.

class FlipCard {
    constructor(el) {
        this.el = el;
        this.staticTop    = el.querySelector('.static.top span');
        this.staticBottom = el.querySelector('.static.bottom span');
        this.flapTop      = el.querySelector('.flap.top span');
        this.flapBottom   = el.querySelector('.flap.bottom span');
        this.value = this.staticTop.textContent;

        // Khi lá dưới lật xong: nửa dưới tĩnh hiện số mới, ẩn hai lá.
        el.querySelector('.flap.bottom').addEventListener('animationend', (e) => {
            if (e.animationName !== 'flipBottom') return;
            this.staticBottom.textContent = this.value;
            el.classList.remove('flipping');
        });
    }

    set(next) {
        if (next === this.value) return;
        const prev = this.value;
        this.value = next;

        this.staticTop.textContent    = next; // nửa trên phía sau: số mới
        this.staticBottom.textContent = prev; // nửa dưới: số cũ cho đến khi lá dưới phủ lên
        this.flapTop.textContent      = prev; // lá trên lật xuống mang số cũ
        this.flapBottom.textContent   = next; // lá dưới hạ xuống mang số mới

        // Khởi động lại animation kể cả khi cú lật trước chưa xong.
        this.el.classList.remove('flipping');
        void this.el.offsetWidth;
        this.el.classList.add('flipping');
    }
}

const pad = (n) => String(n).padStart(2, '0');

const minutesCard = new FlipCard(document.getElementById('minutes'));
const secondsCard = new FlipCard(document.getElementById('seconds'));
const btnStart = document.getElementById('btnStart');
const btnPause = document.getElementById('btnPause');
const btnReset = document.getElementById('btnReset');

let accumulated = 0;   // ms đã đếm trước lần bắt đầu gần nhất
let startedAt = null;  // mốc Date.now() khi đang chạy, null khi đang dừng

function elapsedMs() {
    return accumulated + (startedAt === null ? 0 : Date.now() - startedAt);
}

function render() {
    // Tính theo thời gian thực để không bị trôi giây.
    const total = Math.floor(elapsedMs() / 1000);
    minutesCard.set(pad(Math.floor(total / 60)));
    secondsCard.set(pad(total % 60));
}

function updateButtons() {
    const running = startedAt !== null;
    btnStart.disabled = running;
    btnStart.textContent = !running && accumulated > 0 ? 'Tiếp tục' : 'Bắt đầu';
    btnPause.disabled = !running;
    btnReset.disabled = !running && accumulated === 0;
}

btnStart.addEventListener('click', () => {
    if (startedAt !== null) return;
    startedAt = Date.now();
    updateButtons();
});

btnPause.addEventListener('click', () => {
    if (startedAt === null) return;
    accumulated += Date.now() - startedAt;
    startedAt = null;
    render();
    updateButtons();
});

btnReset.addEventListener('click', () => {
    accumulated = 0;
    startedAt = null;
    render();
    updateButtons();
});

render();
updateButtons();
setInterval(() => { if (startedAt !== null) render(); }, 200);

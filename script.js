// Đồng hồ đếm giây dạng lật (jQuery): thẻ trên = phút, thẻ dưới = giây.

$(function () {
    function createFlipCard($el) {
        const $staticTop    = $el.find('.static.top span');
        const $staticBottom = $el.find('.static.bottom span');
        const $flapTop      = $el.find('.flap.top span');
        const $flapBottom   = $el.find('.flap.bottom span');
        let value = $staticTop.text();

        // Khi lá dưới lật xong: nửa dưới tĩnh hiện số mới, ẩn hai lá.
        $el.find('.flap.bottom').on('animationend', function (e) {
            if (e.originalEvent.animationName !== 'flipBottom') return;
            $staticBottom.text(value);
            $el.removeClass('flipping');
        });

        return {
            set(next) {
                if (next === value) return;
                const prev = value;
                value = next;

                $staticTop.text(next);    // nửa trên phía sau: số mới
                $staticBottom.text(prev); // nửa dưới: số cũ cho đến khi lá dưới phủ lên
                $flapTop.text(prev);      // lá trên lật xuống mang số cũ
                $flapBottom.text(next);   // lá dưới hạ xuống mang số mới

                // Khởi động lại animation kể cả khi cú lật trước chưa xong.
                $el.removeClass('flipping');
                void $el[0].offsetWidth;
                $el.addClass('flipping');
            }
        };
    }

    const pad = (n) => String(n).padStart(2, '0');

    const minutesCard = createFlipCard($('#minutes'));
    const secondsCard = createFlipCard($('#seconds'));
    const $btnStart = $('#btnStart');
    const $btnPause = $('#btnPause');
    const $btnReset = $('#btnReset');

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
        $btnStart.prop('disabled', running)
                 .text(!running && accumulated > 0 ? 'Tiếp tục' : 'Bắt đầu');
        $btnPause.prop('disabled', !running);
        $btnReset.prop('disabled', !running && accumulated === 0);
    }

    $btnStart.on('click', function () {
        if (startedAt !== null) return;
        startedAt = Date.now();
        updateButtons();
    });

    $btnPause.on('click', function () {
        if (startedAt === null) return;
        accumulated += Date.now() - startedAt;
        startedAt = null;
        render();
        updateButtons();
    });

    $btnReset.on('click', function () {
        accumulated = 0;
        startedAt = null;
        render();
        updateButtons();
    });

    render();
    updateButtons();
    setInterval(function () { if (startedAt !== null) render(); }, 200);
});

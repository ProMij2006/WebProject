/*jslint browser, long */
// Анимация через requestAnimationFrame. Возвращает функцию отмены.
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function easeInOut(t) {
    return (
        t < 0.5
        ? 2 * t * t
        : 1 - Math.pow(-2 * t + 2, 2) / 2
    );
}

function animate({duration, from, onDone, onUpdate, to}) {
    let frame = 0;
    let cancelled = false;
    const total = (
        reduced.matches
        ? 0
        : duration * (Math.abs(to - from) || 1)
    );
    let start = null;

    function tick(now) {
        if (cancelled) {
            return;
        }
        if (start === null) {
            start = now;
        }
        const t = (
            total === 0
            ? 1
            : Math.min((now - start) / total, 1)
        );
        onUpdate(from + (to - from) * easeInOut(t));
        if (t < 1) {
            frame = window.requestAnimationFrame(tick);
        } else if (onDone) {
            onDone();
        }
    }

    frame = window.requestAnimationFrame(tick);
    return function cancel() {
        cancelled = true;
        window.cancelAnimationFrame(frame);
    };
}

export {animate};

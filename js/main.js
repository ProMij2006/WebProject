/*jslint browser, long */
(function () {
    "use strict";

    const desktop = window.matchMedia("(min-width: 992px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function one(selector, root) {
        return (root || document).querySelector(selector);
    }

    function all(selector, root) {
        return Array.from((root || document).querySelectorAll(selector));
    }

/* P2-J01 */

/* P3-J01 */

    /* ---------- Меню ---------- */

    function initMenu() {
        const burger = one("#burger");
        const menu = one("#menu");
        const topbar = one("#topbar");
        const dropdowns = all(".menu__item--dropdown");

        function slide(panel, open) {
            const element = window.jQuery(panel);
            const speed = (
                reducedMotion.matches
                ? 0
                : 320
            );
            element.stop(true);
            const height = (
                open
                ? panel.scrollHeight
                : 0
            );
            element.animate({height}, speed, function () {
                panel.style.height = (
                    open
                    ? "auto"
                    : "0px"
                );
            });
        }

        function setSubmenu(item, isOpen) {
            const toggle = one(".menu__toggle", item);
            const submenu = one(".submenu", item);
            const wasOpen = item.classList.contains("is-open");
            item.classList.toggle("is-open", isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
            if (!desktop.matches && wasOpen !== isOpen) {
                slide(submenu, isOpen);
            }
        }

        function setMenu(isOpen) {
            burger.setAttribute("aria-expanded", String(isOpen));
            burger.setAttribute("aria-label", (
                isOpen
                ? "Закрыть меню"
                : "Открыть меню"
            ));
            menu.classList.toggle("is-open", isOpen);
            slide(menu, isOpen);
            if (!isOpen) {
                dropdowns.forEach(function (item) {
                    setSubmenu(item, false);
                });
            }
        }

        burger.addEventListener("click", function () {
            setMenu(burger.getAttribute("aria-expanded") !== "true");
        });

        dropdowns.forEach(function (item) {
            one(".menu__toggle", item).addEventListener("click", function () {
                const isOpen = !item.classList.contains("is-open");
                if (desktop.matches) {
                    dropdowns.forEach(function (other) {
                        if (other !== item) {
                            setSubmenu(other, false);
                        }
                    });
                }
                setSubmenu(item, isOpen);
            });
        });

        all("a", menu).forEach(function (link) {
            link.addEventListener("click", function () {
                if (!desktop.matches) {
                    setMenu(false);
                } else {
                    dropdowns.forEach(function (item) {
                        setSubmenu(item, false);
                        link.blur();
                    });
                }
            });
        });

        document.addEventListener("click", function (event) {
            if (!topbar.contains(event.target)) {
                if (!desktop.matches && burger.getAttribute("aria-expanded") === "true") {
                    setMenu(false);
                }
                dropdowns.forEach(function (item) {
                    if (desktop.matches) {
                        setSubmenu(item, false);
                    }
                });
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                if (!desktop.matches) {
                    setMenu(false);
                }
                dropdowns.forEach(function (item) {
                    setSubmenu(item, false);
                });
            }
        });

        // при смене ширины экрана сбрасываем инлайновые высоты
        desktop.addEventListener("change", function () {
            window.jQuery(menu).stop(true);
            menu.style.height = "";
            burger.setAttribute("aria-label", "Открыть меню");
            menu.classList.remove("is-open");
            burger.setAttribute("aria-expanded", "false");
            dropdowns.forEach(function (item) {
                const submenu = one(".submenu", item);
                window.jQuery(submenu).stop(true);
                submenu.style.height = "";
                submenu.dataset.state = "";
                item.classList.remove("is-open");
                one(".menu__toggle", item).setAttribute("aria-expanded", "false");
            });
        });
    }

/* P2-J02 */

/* P3-J02 */

/* P3-J03 */

/* P2-J03 */

    /* ---------- Видео в шапке ---------- */

    function initVideo() {
        const video = one(".header__video");
        if (video && reducedMotion.matches) {
            video.pause();
            video.removeAttribute("autoplay");
        }
    }

/* P2-J04 */

/* P2-J05 */
    initVideo();
    initMenu();
/* P2-J06 */
/* P3-J04 */
/* P2-J07 */
}());

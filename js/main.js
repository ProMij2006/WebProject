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

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    /* ---------- Плавное раскрытие блока по высоте (CSS-transition) ---------- */

    function expand(panel) {
        panel.dataset.state = "open";
        panel.style.height = panel.scrollHeight + "px";
        window.setTimeout(function () {
            if (panel.dataset.state === "open") {
                panel.style.height = "auto";
            }
        }, 380);
    }

    function collapse(panel) {
        panel.dataset.state = "closed";
        panel.style.height = panel.scrollHeight + "px";
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                if (panel.dataset.state === "closed") {
                    panel.style.height = "0px";
                }
            });
        });
    }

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

    /* ---------- Слайдер отзывов ---------- */

    function initSlider() {
        const slider = one("#slider");
        const slides = all(".review", slider);
        const current = one("#cur");
        const total = one("#total");
        let index = 0;
        let touchStart = null;

        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, position) {
                if (position === index) {
                    slide.hidden = false;
                    window.requestAnimationFrame(function () {
                        slide.classList.add("is-active");
                    });
                } else {
                    slide.classList.remove("is-active");
                    slide.hidden = true;
                }
            });
            current.textContent = pad(index + 1);
        }

        total.textContent = pad(slides.length);
        one("#prev").addEventListener("click", function () {
            show(index - 1);
        });
        one("#next").addEventListener("click", function () {
            show(index + 1);
        });
        slider.addEventListener("touchstart", function (event) {
            touchStart = event.changedTouches[0].clientX;
        }, {passive: true});
        slider.addEventListener("touchend", function (event) {
            const delta = event.changedTouches[0].clientX - touchStart;
            if (touchStart !== null && Math.abs(delta) > 50) {
                show(index - Math.sign(delta));
            }
            touchStart = null;
        }, {passive: true});
        show(0);
    }

    /* ---------- FAQ ---------- */

    function initFaq() {
        const items = all(".faq__item");

        function setItem(item, isOpen) {
            const panel = one(".faq__a", item);
            item.classList.toggle("is-open", isOpen);
            one(".faq__q", item).setAttribute("aria-expanded", String(isOpen));
            if (isOpen) {
                expand(panel);
            } else {
                collapse(panel);
            }
        }

        items.forEach(function (item) {
            const panel = one(".faq__a", item);
            if (item.classList.contains("is-open")) {
                panel.dataset.state = "open";
                panel.style.height = "auto";
            } else {
                panel.dataset.state = "closed";
                panel.style.height = "0px";
            }
            one(".faq__q", item).addEventListener("click", function () {
                const willOpen = !item.classList.contains("is-open");
                items.forEach(function (other) {
                    if (other !== item && other.classList.contains("is-open")) {
                        setItem(other, false);
                    }
                });
                setItem(item, willOpen);
            });
        });
    }

    /* ---------- Форма ---------- */

    function initForm() {
        const form = one("#contactForm");
        const button = one("#submitBtn");
        const status = one("#formStatus");
        const data = window.contactData;
        const fields = data.fields;
        let autoMessage = "";

        function values() {
            const draft = {};
            fields.forEach(function (name) {
                draft[name] = form.elements[name].value;
            });
            return draft;
        }

        function saveDraft() {
            data.write(values(), "footer");
        }

        function setError(name, message) {
            const field = one("[data-err=\"" + name + "\"]", form).closest(".field");
            one("[data-err=\"" + name + "\"]", form).textContent = message;
            field.classList.toggle("has-error", message !== "");
            if (form.elements[name]) {
                form.elements[name].setAttribute("aria-invalid", String(message !== ""));
            }
        }

        function validate() {
            const errors = data.validate(values(), form.elements.agree.checked);
            let firstInvalid = null;
            ["name", "phone", "email", "agree"].forEach(function (name) {
                setError(name, errors[name] || "");
                if (errors[name] && !firstInvalid) {
                    firstInvalid = form.elements[name];
                }
            });
            if (firstInvalid) {
                firstInvalid.focus();
            }
            return firstInvalid === null;
        }

        function showStatus(kind, text) {
            status.className = "form__status is-" + kind;
            status.textContent = text;
        }

        function setLoading(isLoading) {
            button.disabled = isLoading;
            button.classList.toggle("is-loading", isLoading);
            button.setAttribute("aria-busy", String(isLoading));
            one(".btn__label", button).textContent = (
                isLoading
                ? "Отправляем…"
                : "Свяжитесь с нами"
            );
        }

        function send() {
            setLoading(true);
            showStatus("", "");
            data.send(values()).then(function () {
                form.reset();
                saveDraft();
                autoMessage = "";
                showStatus("ok", "Спасибо! Заявка отправлена, наш менеджер свяжется с вами.");
            }).catch(function () {
                showStatus("error", "Не удалось отправить заявку. Пожалуйста, отправьте форму ещё раз.");
            }).then(function () {
                setLoading(false);
            });
        }

        function restore() {
            const draft = data.read();
            fields.forEach(function (name) {
                form.elements[name].value = draft[name];
            });
        }

        restore();
        form.addEventListener("draftchange", function (event) {
            if (event.detail === "dialog") {
                restore();
                form.elements.agree.checked = false;
                ["name", "phone", "email", "agree"].forEach(function (name) {
                    setError(name, "");
                });
                showStatus("", "");
            }
        });

        form.addEventListener("input", function (event) {
            const name = event.target.name;
            if (name && one("[data-err=\"" + name + "\"]", form)) {
                setError(name, "");
            }
            if (fields.includes(name)) {
                saveDraft();
            }
        });
        form.addEventListener("change", function (event) {
            if (event.target.name === "agree") {
                setError("agree", "");
            }
        });
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!button.disabled && validate()) {
                send();
            }
        });

        // кнопки тарифов подставляют выбранный тариф в комментарий
        all("[data-plan]").forEach(function (link) {
            link.addEventListener("click", function () {
                const message = form.elements.message;
                if (!message.disabled && (message.value === "" || message.value === autoMessage)) {
                    autoMessage = "Здравствуйте! Интересует тариф «" + link.dataset.plan + "».";
                    message.value = autoMessage;
                    saveDraft();
                }
            });
        });
    }

    /* ---------- Бесконечные ленты логотипов ---------- */

    function initMarquee() {
        const rows = all(".marquee__row");
        const speeds = [25, 30]; // px в секунду
        let timer = null;

        function build(row, index) {
            all("[data-clone]", row).forEach(function (clone) {
                clone.remove();
            });
            const items = all("li", row);
            const setWidth = items.reduce(function (sum, item) {
                return sum + item.offsetWidth + parseFloat(window.getComputedStyle(item).marginRight);
            }, 0);
            if (setWidth === 0) {
                return;
            }
            // копий нужно столько, чтобы лента всегда перекрывала экран
            const copies = Math.ceil(window.innerWidth / setWidth);
            Array.from({length: copies}).forEach(function () {
                items.forEach(function (item) {
                    const clone = item.cloneNode(true);
                    clone.setAttribute("data-clone", "");
                    clone.setAttribute("aria-hidden", "true");
                    one("img", clone).alt = "";
                    row.appendChild(clone);
                });
            });
            const duration = setWidth / speeds[index % speeds.length];
            row.style.setProperty("--shift", setWidth + "px");
            row.style.animationDuration = duration + "s";
            // вторая лента стартует с другого места, чтобы ряды не двигались синхронно
            row.style.animationDelay = (
                index % 2 === 1
                ? "-" + (duration / 2) + "s"
                : "0s"
            );
        }

        function buildAll() {
            rows.forEach(build);
        }

        buildAll();
        window.addEventListener("resize", function () {
            window.clearTimeout(timer);
            timer = window.setTimeout(buildAll, 250);
        });
    }

    /* ---------- Видео в шапке ---------- */

    function initVideo() {
        const video = one(".header__video");
        if (video && reducedMotion.matches) {
            video.pause();
            video.removeAttribute("autoplay");
        }
    }

    function initDetails() {
        const dialog = one("#details");
        const title = one("#details-title");
        const content = one("#details-content");
        all("[data-details]").forEach(function (link) {
            link.addEventListener("click", function (event) {
                event.preventDefault();
                content.replaceChildren();
                if (link.dataset.details === "team") {
                    title.textContent = link.textContent;
                    all(".person").forEach(function (person) {
                        const name = document.createElement("h3");
                        name.textContent = one(".person__name", person).textContent;
                        content.append(name, one(".person__role", person).cloneNode(true));
                    });
                } else {
                    title.textContent = one(".case__title", link).textContent;
                    const image = document.createElement("img");
                    image.src = link.getAttribute("href");
                    image.alt = "";
                    const description = document.createElement("p");
                    description.textContent = link.dataset.details;
                    content.append(image, description);
                }
                dialog.showModal();
            });
        });
    }

    initDetails();
    initVideo();
    initMenu();
    initSlider();
    initFaq();
    initForm();
    initMarquee();
}());

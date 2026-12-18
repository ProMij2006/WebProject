/*jslint browser, long */
(function () {
    "use strict";

    const key = "drupal-coder-form";
    const fields = ["name", "phone", "email", "message"];
    const form = document.getElementById("contactForm");
    let draft = {email: "", message: "", name: "", phone: ""};
    let pending = false;

    try {
        const saved = JSON.parse(window.localStorage.getItem(key)) || {};
        fields.forEach(function (name) {
            if (typeof saved[name] === "string") {
                draft[name] = saved[name];
            }
        });
    } catch (ignore) {
        // При запрете LocalStorage черновик остаётся в памяти вкладки.
    }

    function read() {
        return Object.assign({}, draft);
    }

    function write(values, source) {
        draft = Object.assign({}, values);
        try {
            if (fields.some(function (name) {
                return draft[name] !== "";
            })) {
                window.localStorage.setItem(key, JSON.stringify(draft));
            } else {
                window.localStorage.removeItem(key);
            }
        } catch (ignore) {
            // Формы синхронизируются и без постоянного хранилища.
        }
        form.dispatchEvent(new window.CustomEvent("draftchange", {detail: source}));
    }

    function validate(values, agree) {
        const errors = {};
        const digits = values.phone.replace(/\D/g, "");
        const phone = (/^[\d\s()+\-]+$/);
        const email = (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/);
        if (values.name.trim().length < 2) {
            errors.name = "Пожалуйста, укажите имя";
        }
        if (digits.length < 10 || digits.length > 15 || !phone.test(values.phone)) {
            errors.phone = "Введите телефон, например +7 900 123-45-67";
        }
        if (!email.test(values.email.trim())) {
            errors.email = "Введите корректный e-mail";
        }
        if (!agree) {
            errors.agree = "Необходимо согласие на обработку данных";
        }
        return errors;
    }

    function setPending(value) {
        pending = value;
        Array.from(form.elements).forEach(function (element) {
            element.disabled = value;
        });
        document.querySelectorAll("[data-open-contact]").forEach(function (button) {
            button.disabled = value;
        });
    }

    async function send(values) {
        if (pending) {
            throw new Error("Запрос уже отправлен");
        }
        const controller = new window.AbortController();
        const body = new window.FormData();
        fields.forEach(function (name) {
            body.append(name, values[name]);
        });
        body.append("_subject", "Заявка на поддержку сайта (Drupal-coder)");
        const timer = window.setTimeout(function () {
            controller.abort();
        }, 15000);
        setPending(true);
        try {
            const response = await window.fetch(form.dataset.endpoint, {
                body,
                headers: {Accept: "application/json"},
                method: "POST",
                signal: controller.signal
            });
            if (!response.ok) {
                return Promise.reject(new Error("HTTP " + response.status));
            }
        } finally {
            setPending(false);
            window.clearTimeout(timer);
        }
    }

    window.contactData = Object.freeze({fields, read, send, validate, write});
}());

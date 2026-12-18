import React from "react";
import {createRoot} from "react-dom/client";
import {Provider} from "react-redux";
import {BrowserRouter} from "react-router-dom";
import ContactApp from "./components/ContactApp.jsx";
import {CONTACT_PATH} from "./config.js";
import {store} from "./store/index.js";

// Сайт может лежать не в корне (например, /repo/), поэтому базовый путь вычисляем из адреса
function getBasename() {
    const path = window.location.pathname
        .replace(/\/index\.html$/, "")
        .replace(new RegExp(CONTACT_PATH + "/?$"), "");
    return path.replace(/\/+$/, "") || "/";
}

// после 404.html (GitHub Pages) возвращаем исходный адрес, например /repo/contact
try {
    const saved = window.sessionStorage.getItem("dc-redirect");
    if (saved) {
        window.sessionStorage.removeItem("dc-redirect");
        if (new URL(saved).origin === window.location.origin) {
            window.history.replaceState(null, "", saved);
        }
    }
} catch (ignore) {
    // sessionStorage может быть недоступен — ничего страшного
}

const host = document.getElementById("app-root");
if (host) {
    createRoot(host).render(
        <Provider store={store}>
            <BrowserRouter basename={getBasename()}>
                <ContactApp />
            </BrowserRouter>
        </Provider>
    );
}

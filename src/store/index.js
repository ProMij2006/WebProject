/*jslint browser, long */
import {configureStore} from "@reduxjs/toolkit";
import {actions, reducer} from "./contactSlice.js";

const store = configureStore({reducer: {contact: reducer}});
const data = window.contactData;
let lastValues = store.getState().contact.values;
let updating = false;

document.getElementById("contactForm").addEventListener("draftchange", function (event) {
    if (event.detail === "footer") {
        updating = true;
        try {
            store.dispatch(actions.loadDraft(data.read()));
        } finally {
            updating = false;
        }
    }
});

store.subscribe(function () {
    const values = store.getState().contact.values;
    if (values !== lastValues) {
        lastValues = values;
        if (!updating) {
            data.write(values, "dialog");
        }
    }
});

export {store};

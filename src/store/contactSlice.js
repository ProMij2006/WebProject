/*jslint browser, long */
import {createSlice} from "@reduxjs/toolkit";
import {TEXT} from "../config.js";

const data = window.contactData;
const initialState = {
    agree: false,
    errorText: "",
    errors: {},
    isOpen: false,
    origin: null,
    status: "idle",
    values: data.read(),
    view: "form"
};

const contactSlice = createSlice({
    initialState,
    name: "contact",
    reducers: {
        closeDialog(state) {
            state.isOpen = false;
        },
        loadDraft(state, action) {
            state.values = action.payload;
            state.errors = {};
            state.agree = false;
            state.view = "form";
        },
        openDialog(state, action) {
            state.isOpen = true;
            if (action.payload) {
                state.origin = action.payload;
            }
        },
        resetDialog(state) {
            // вызывается после анимации закрытия
            state.origin = null;
            if (state.status === "sending") {
                return;
            }
            state.view = "form";
            state.status = "idle";
            state.errorText = "";
            state.errors = {};
        },
        sendFailed(state) {
            state.status = "error";
            state.errorText = TEXT.error;
        },
        sendStarted(state) {
            state.status = "sending";
            state.errorText = "";
        },
        sendSucceeded(state) {
            state.status = "idle";
            state.view = "success";
            state.values = {email: "", message: "", name: "", phone: ""};
            state.agree = false;
        },
        setAgree(state, action) {
            state.agree = action.payload;
            delete state.errors.agree;
        },
        setErrors(state, action) {
            state.errors = action.payload;
        },
        setField(state, action) {
            state.values[action.payload.name] = action.payload.value;
            delete state.errors[action.payload.name];
        }
    }
});

const actions = contactSlice.actions;
const reducer = contactSlice.reducer;

// thunk: проверка, отправка через fetch, обработка ошибки
function submitContact() {
    return async function (dispatch, getState) {
        const state = getState().contact;
        if (state.status === "sending") {
            return;
        }
        const errors = data.validate(state.values, state.agree);
        dispatch(actions.setErrors(errors));
        if (Object.keys(errors).length > 0) {
            return;
        }

        dispatch(actions.sendStarted());
        try {
            await data.send(state.values);
            dispatch(actions.sendSucceeded());
        } catch (ignore) {
            dispatch(actions.sendFailed());
        }
    };
}

export {actions, reducer, submitContact};

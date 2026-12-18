import React, {useCallback, useEffect} from "react";
import {useDispatch} from "react-redux";
import {useLocation, useMatch, useNavigate} from "react-router-dom";
import {CONTACT_PATH} from "../config.js";
import {actions} from "../store/contactSlice.js";
import ContactDialog from "./ContactDialog.jsx";

export default function ContactApp() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isContactRoute = Boolean(useMatch(CONTACT_PATH));

    // адрес -> состояние окна (работает и для кнопки «Назад», и для прямой ссылки /contact)
    useEffect(function () {
        if (isContactRoute) {
            dispatch(actions.openDialog());
        } else {
            dispatch(actions.closeDialog());
        }
    }, [isContactRoute, dispatch]);

    // клик по любому элементу с data-open-contact (кнопка в шапке — обычный HTML)
    useEffect(function () {
        function onClick(event) {
            const trigger = event.target.closest("[data-open-contact]");
            if (!trigger) {
                return;
            }
            event.preventDefault();
            const rect = trigger.getBoundingClientRect();
            dispatch(actions.openDialog({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            }));
            if (location.pathname !== CONTACT_PATH) {
                navigate(CONTACT_PATH);
            }
        }
        document.addEventListener("click", onClick);
        return function () {
            document.removeEventListener("click", onClick);
        };
    }, [dispatch, navigate, location.pathname]);

    // закрытие: если мы пришли сюда кликом — возвращаемся назад по истории, иначе на главную
    const requestClose = useCallback(function () {
        const index = window.history.state && window.history.state.idx;
        if (index > 0) {
            navigate(-1);
        } else {
            navigate("/", {replace: true});
        }
    }, [navigate]);

    return <ContactDialog onRequestClose={requestClose} />;
}

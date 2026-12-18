import React, {useEffect, useRef, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {ANIMATION_MS, TEXT} from "../config.js";
import {animate} from "../lib/animate.js";
import {actions, submitContact} from "../store/contactSlice.js";

const FOCUSABLE = "input:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href]";

function Field({disabled, id, name, type, placeholder, autoComplete, label, value, error, onChange, textarea}) {
    const props = {
        disabled,
        id,
        name,
        placeholder,
        value,
        onChange,
        autoComplete,
        "aria-invalid": error ? "true" : "false"
    };
    return (
        <div className={"field" + (error ? " has-error" : "")}>
            <label className="sr-only" htmlFor={id}>{label}</label>
            {textarea
                ? <textarea rows={4} {...props} />
                : <input type={type} {...props} />}
            <span className="field__err">{error}</span>
        </div>
    );
}

export default function ContactDialog({onRequestClose}) {
    const dispatch = useDispatch();
    const {isOpen, origin, view, status, errorText, values, agree, errors} = useSelector(function (state) {
        return state.contact;
    });
    const [mounted, setMounted] = useState(false);
    const overlayRef = useRef(null);
    const cardRef = useRef(null);
    const progress = useRef(0);
    const cancelRef = useRef(null);
    const originRef = useRef(null);
    originRef.current = origin;

    function apply(p) {
        progress.current = p;
        const overlay = overlayRef.current;
        const card = cardRef.current;
        if (!overlay || !card) {
            return;
        }
        overlay.style.opacity = String(p);
        card.style.opacity = String(Math.min(1, p * 1.5));
        if (p >= 1) {
            card.style.transform = "none";
            return;
        }
        const o = originRef.current;
        // окно вылетает из центра нажатой кнопки (или чуть снизу, если кнопки нет)
        const dx = o
            ? (o.x - window.innerWidth / 2) * (1 - p)
            : 0;
        const dy = o
            ? (o.y - window.innerHeight / 2) * (1 - p)
            : 24 * (1 - p);
        const scale = o
            ? 0.2 + 0.8 * p
            : 0.92 + 0.08 * p;
        card.style.transform = "translate(" + dx + "px, " + dy + "px) scale(" + scale + ")";
    }

    // монтируем окно, когда его просят открыть
    useEffect(function () {
        if (isOpen) {
            setMounted(true);
        }
    }, [isOpen]);

    // анимация открытия / закрытия через requestAnimationFrame
    useEffect(function () {
        if (!mounted) {
            return undefined;
        }
        const target = isOpen
            ? 1
            : 0;
        if (cancelRef.current) {
            cancelRef.current();
        }
        cancelRef.current = animate({
            from: progress.current,
            to: target,
            duration: ANIMATION_MS,
            onUpdate: apply,
            onDone: function () {
                cancelRef.current = null;
                if (target === 1) {
                    const first = cardRef.current && cardRef.current.querySelector("input, button");
                    if (first) {
                        first.focus();
                    }
                } else {
                    setMounted(false);
                    dispatch(actions.resetDialog());
                }
            }
        });
        return undefined;
    }, [isOpen, mounted]);

    useEffect(function () {
        return function () {
            if (cancelRef.current) {
                cancelRef.current();
            }
        };
    }, []);

    // блокируем прокрутку страницы, пока окно показано
    useEffect(function () {
        document.body.classList.toggle("has-dialog", mounted);
        return function () {
            document.body.classList.remove("has-dialog");
        };
    }, [mounted]);

    // Esc закрывает окно
    useEffect(function () {
        if (!isOpen) {
            return undefined;
        }
        function onKey(event) {
            if (event.key === "Escape") {
                onRequestClose();
            }
        }
        document.addEventListener("keydown", onKey);
        return function () {
            document.removeEventListener("keydown", onKey);
        };
    }, [isOpen, onRequestClose]);

    if (!mounted) {
        return null;
    }

    function trapTab(event) {
        if (event.key !== "Tab") {
            return;
        }
        const items = Array.from(cardRef.current.querySelectorAll(FOCUSABLE));
        if (items.length === 0) {
            return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    function change(name) {
        return function (event) {
            dispatch(actions.setField({name, value: event.target.value}));
        };
    }

    function submit(event) {
        event.preventDefault();
        dispatch(submitContact());
    }

    const sending = status === "sending";

    return (
        <div
            className="dialog"
            ref={overlayRef}
            style={{opacity: 0}}
            onMouseDown={function (event) {
                if (event.target === overlayRef.current) {
                    onRequestClose();
                }
            }}
        >
            <div
                className="dialog__card"
                ref={cardRef}
                style={{opacity: 0}}
                role="dialog"
                aria-modal="true"
                aria-labelledby="dialog-title"
                onKeyDown={trapTab}
            >
                <button className="dialog__close" type="button" aria-label="Закрыть" onClick={onRequestClose}>
                    {"×"}
                </button>
                <h2 className="dialog__title" id="dialog-title">Связаться с нами</h2>

                {view === "success"
                    ? (
                        <div className="dialog__success" role="status">
                            <p>{TEXT.success}</p>
                            <button className="btn btn--red" type="button" onClick={onRequestClose}>Закрыть</button>
                        </div>
                    )
                    : (
                        <form className="dialog__form" noValidate onSubmit={submit}>
                            <Field disabled={sending}
                                id="d-name" name="name" type="text" label="Ваше имя" placeholder="Ваше имя"
                                autoComplete="name" value={values.name} error={errors.name} onChange={change("name")}
                            />
                            <Field disabled={sending}
                                id="d-phone" name="phone" type="tel" label="Телефон" placeholder="Телефон"
                                autoComplete="tel" value={values.phone} error={errors.phone} onChange={change("phone")}
                            />
                            <Field disabled={sending}
                                id="d-email" name="email" type="email" label="E-mail" placeholder="E-mail"
                                autoComplete="email" value={values.email} error={errors.email} onChange={change("email")}
                            />
                            <Field disabled={sending}
                                id="d-msg" name="message" label="Ваш комментарий" placeholder="Ваш комментарий"
                                value={values.message} onChange={change("message")} textarea
                            />
                            <div className={"field field--check" + (errors.agree ? " has-error" : "")}>
                                <input
                                    id="d-agree" name="agree" type="checkbox" checked={agree} disabled={sending}
                                    onChange={function (event) {
                                        dispatch(actions.setAgree(event.target.checked));
                                    }}
                                />
                                <label htmlFor="d-agree">
                                    {"Отправляя заявку, я даю согласие на "}
                                    <a href="privacy.html" target="_blank" rel="noopener">обработку своих персональных данных</a>
                                    {"."}
                                    <span className="req">*</span>
                                </label>
                                <span className="field__err">{errors.agree}</span>
                            </div>
                            <button
                                className={"btn btn--red btn--block" + (sending ? " is-loading" : "")}
                                type="submit"
                                disabled={sending}
                                aria-busy={sending}
                            >
                                <span className="btn__label">{sending ? TEXT.sending : TEXT.submit}</span>
                                <span className="btn__spinner" aria-hidden="true" />
                            </button>
                            <p className={"form__status" + (status === "error" ? " is-error" : "")} role="alert">
                                {errorText}
                            </p>
                        </form>
                    )}
            </div>
        </div>
    );
}

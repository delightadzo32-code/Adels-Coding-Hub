"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = {
  label: string;
  name: string;
  autoComplete: string;
  confirmFor?: string;
  help?: string;
};

export function PasswordField({ label, name, autoComplete, confirmFor, help }: Props) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  function checkMatch(input: HTMLInputElement) {
    if (!confirmFor) return;
    const original = input.form?.elements.namedItem(confirmFor) as HTMLInputElement | null;
    const mismatch = Boolean(input.value && original?.value && input.value !== original.value);
    input.setCustomValidity(mismatch ? "Passwords do not match" : "");
    setMessage(mismatch ? "Passwords do not match." : input.value ? "Passwords match." : "");
  }

  return <label className="full">{label}
    <span className="password-input">
      <input name={name} type={visible ? "text" : "password"} required minLength={8} autoComplete={autoComplete} onInput={(event) => checkMatch(event.currentTarget)}/>
      <button type="button" onClick={() => setVisible(value => !value)} aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} title={`${visible ? "Hide" : "Show"} password`}>
        {visible ? <EyeOff size={19}/> : <Eye size={19}/>}<span>{visible ? "Hide" : "Show"}</span>
      </button>
    </span>
    {help && <small>{help}</small>}
    {message && <small className={message.includes("not") ? "field-error" : "field-success"}>{message}</small>}
  </label>;
}

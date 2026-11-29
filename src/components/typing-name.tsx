"use client";

import { useEffect, useRef, useState } from "react";

const TYPE_MS = 120;
const DELETE_MS = 70;
const HOLD_MS = 1800;
const RESTART_MS = 600;
const START_DELAY_MS = 400;

export function TypingName({ name }: { name: string }) {
  const [text, setText] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!name) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(name);
      return;
    }

    let index = 0;
    let deleting = false;
    setText("");

    const tick = () => {
      if (deleting) {
        index -= 1;
        setText(name.slice(0, index));

        if (index === 0) {
          deleting = false;
          timerRef.current = setTimeout(tick, RESTART_MS);
        } else {
          timerRef.current = setTimeout(tick, DELETE_MS);
        }
        return;
      }

      index += 1;
      setText(name.slice(0, index));

      if (index === name.length) {
        deleting = true;
        timerRef.current = setTimeout(tick, HOLD_MS);
      } else {
        timerRef.current = setTimeout(tick, TYPE_MS + Math.random() * 80);
      }
    };

    timerRef.current = setTimeout(tick, START_DELAY_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [name]);

  return (
    <h1
      className="mt-4 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl"
      aria-label={name}
    >
      <span className="sr-only">{name}</span>
      <span className="terminal-line" aria-hidden="true">
        <span className="terminal-prompt">&gt;</span>
        <span className="typing-wrap">
          <span className="typing-placeholder">{name}</span>
          <span className="typing-live">
            {text}
            <span className="typing-caret" />
          </span>
        </span>
      </span>
    </h1>
  );
}

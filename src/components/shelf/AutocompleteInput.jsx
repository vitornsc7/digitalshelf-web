import { useRef, useState } from "react";
import { completionFor } from "../../lib/shelf";

function lastSegment(value, multiple) {
  if (!multiple) return { prefix: "", typed: value };
  const cut = Math.max(value.lastIndexOf(","), value.lastIndexOf(";")) + 1;
  const rest = value.slice(cut);
  const spaces = rest.length - rest.trimStart().length;
  return { prefix: value.slice(0, cut + spaces), typed: rest.slice(spaces) };
}

export default function AutocompleteInput({ value, onChange, options, multiple = false, className = "", ...props }) {
  const input = useRef(null);
  const [focused, setFocused] = useState(false);
  const [caretAtEnd, setCaretAtEnd] = useState(true);
  const [overflowing, setOverflowing] = useState(false);

  const { prefix, typed } = lastSegment(value, multiple);
  const match = focused && caretAtEnd && !overflowing ? completionFor(options, typed) : null;
  const ghost = match ? match.slice(typed.length) : "";

  const track = (element) => {
    const end = element.value.length;
    setCaretAtEnd(element.selectionStart === end && element.selectionEnd === end);
    setOverflowing(element.scrollWidth > element.clientWidth);
  };

  const accept = () => {
    const next = prefix + match;
    onChange(next);
    requestAnimationFrame(() => {
      const element = input.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(next.length, next.length);
      track(element);
    });
  };

  return (
    <div className="relative">
      <input
        ref={input}
        value={value}
        autoComplete="off"
        onChange={(event) => {
          onChange(event.target.value);
          track(event.target);
        }}
        onSelect={(event) => track(event.currentTarget)}
        onFocus={(event) => {
          setFocused(true);
          track(event.currentTarget);
        }}
        onBlur={() => setFocused(false)}
        onKeyDown={(event) => {
          if (event.key !== "Tab" || event.shiftKey || !ghost) return;
          event.preventDefault();
          accept();
        }}
        className={className}
        {...props}
      />
      {ghost && (
        <div
          aria-hidden="true"
          className={`${className} pointer-events-none absolute inset-0 overflow-hidden whitespace-pre border-transparent! bg-transparent!`}
        >
          <span className="invisible">{value}</span>
          <span
            onPointerDown={(event) => {
              event.preventDefault();
              accept();
            }}
            className="pointer-events-auto cursor-pointer text-olive-600"
          >
            {ghost}
          </span>
        </div>
      )}
    </div>
  );
}

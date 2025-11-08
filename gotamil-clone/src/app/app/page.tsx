"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function AppEditor() {
  const [text, setText] = useState("");
  const [corrections, setCorrections] = useState([]);
  const ref = useRef();

  // simple transliteration: very small example mapping (real translit is more complex)
  function transliterateInline(input) {
    // NOTE: replace with real transliteration library or API
    return input.replace(/\bvanakkam\b/gi, "வணக்கம்");
  }

  // handle typing
  function onInput(e) {
    const val = e.target.innerText;
    setText(val);

    // client-side transliteration demo (replace the last word if it matches)
    const t = transliterateInline(val);
    if (t !== val) {
      // naive: replace whole content
      e.target.innerText = t;
      setText(t);
      placeCaretAtEnd(e.target);
    }
  }

  // small helper to keep caret at end after programmatic update
  function placeCaretAtEnd(el) {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // debounced check
  useEffect(() => {
    const id = setTimeout(() => {
      if (text.trim().length < 3) return;
      axios.post("/api/check", { text })
        .then((res) => {
          // expect res.data = { corrections: [ { start, end, original, suggestion, reason } ] }
          setCorrections(res.data.corrections || []);
        })
        .catch(err => console.error(err));
    }, 900);
    return () => clearTimeout(id);
  }, [text]);

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">GoTamil — Editor (clone demo)</h2>

      <div
        ref={ref}
        contentEditable
        onInput={onInput}
        role="textbox"
        suppressContentEditableWarning
        className="min-h-[200px] p-4 border rounded"
        style={{ whiteSpace: "pre-wrap" }}
      >
        Start typing... (try "vanakkam")
      </div>

      <div className="mt-4">
        <h3 className="font-semibold">Corrections</h3>
        <ul>
          {corrections.map((c, i) => (
            <li key={i}>
              <strong>{c.original}</strong> → {c.suggestion} — <em>{c.reason}</em>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

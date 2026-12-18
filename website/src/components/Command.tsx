import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function Command({
  code,
  label,
}: {
  code: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard unavailable; native selection remains active */
    }
  }

  return (
    <div>
      {label && (
        <div
          className="muted"
          style={{ fontSize: "12px", fontWeight: 600, marginBottom: "6px" }}
        >
          {label}
        </div>
      )}
      <div className="code-block">
        <code>{code}</code>
        <button
          type="button"
          className="copy-btn"
          onClick={handleCopy}
          aria-label={copied ? "Copied command" : "Copy command"}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

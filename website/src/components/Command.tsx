import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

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
    <div className="code-block-wrap">
      <div className="code-block-head">
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          <Terminal size={13} />
          <span>{label || "Command"}</span>
        </span>
        <button
          type="button"
          className="copy-btn"
          onClick={handleCopy}
          aria-label={copied ? "Copied command" : "Copy command"}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="code-block-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

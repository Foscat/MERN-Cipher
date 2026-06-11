import { MAX_MESSAGE_LENGTH } from "../state/cipherReducer";
import ResultActions from "./ResultActions";

function MessagePanel({
  id,
  title,
  value,
  onChange,
  readOnly = false,
  disabled = false,
  tone = "default",
  actions = []
}) {
  const count = Array.from(String(value ?? "")).length;
  const describedById = `${id}-count`;

  return (
    <article className={`neo-panel enigma-panel enigma-message-panel is-${tone}`}>
      <div className="enigma-panel-header">
        <h2>{title}</h2>
        <span id={describedById}>{count} / {MAX_MESSAGE_LENGTH}</span>
      </div>

      <label className="enigma-sr-only" htmlFor={id}>{title}</label>
      <textarea
        id={id}
        className="neo-inset enigma-message-box"
        value={value}
        maxLength={MAX_MESSAGE_LENGTH}
        readOnly={readOnly}
        disabled={disabled}
        aria-describedby={describedById}
        spellCheck="false"
        onChange={(event) => onChange?.(event.target.value)}
      />

      {actions.length > 0 ? <ResultActions actions={actions} /> : null}
    </article>
  );
}

export default MessagePanel;

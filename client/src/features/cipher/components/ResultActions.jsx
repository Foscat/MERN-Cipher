function ResultActions({ actions }) {
  return (
    <div className="enigma-action-row" aria-label="Message actions">
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          className={`interactive-surface ${action.variant || "variant-secondary"} size-sm`}
          disabled={action.disabled}
          onClick={action.onClick}
        >
          {action.icon ? <span aria-hidden="true">{action.icon}</span> : null}
          {action.label}
        </button>
      ))}
    </div>
  );
}

export default ResultActions;

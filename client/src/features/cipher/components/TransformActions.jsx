function TransformActions({ isLoading, hasInput, onRun, isEncrypting=true }) {
  return (
    <article className="neo-panel enigma-panel enigma-transform-panel" aria-label="Cipher transform actions">
      <button
        type="button"
        className="interactive-surface enigma-transform-button variant-primary size-lg"
        disabled={!hasInput || isLoading}
        onClick={onRun}
      >
        <span aria-hidden="true">{isLoading ? "..." : ">>"}</span>
        {isLoading ? "Running API" : isEncrypting ? "Encrypt" : "Decrypt"}
      </button>
    </article>
  );
}

export default TransformActions;

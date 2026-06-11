import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import useCipherTransform from "../hooks/useCipherTransform";
import { getApiHealth } from "../services/healthApi";
import {
  CIPHER_ACTIONS,
  cipherReducer,
  initialCipherState
} from "../state/cipherReducer";
import CipherWheel from "./CipherWheel";
import MessagePanel from "./MessagePanel";
import TransformActions from "./TransformActions";

function CipherWorkspace() {
  const [state, dispatch] = useReducer(cipherReducer, initialCipherState);
  const [apiStatus, setApiStatus] = useState({
    label: "Checking API",
    tone: "pending"
  });
  const { runTransform } = useCipherTransform({ state, dispatch });

  useEffect(() => {
    let isMounted = true;

    getApiHealth()
      .then((payload) => {
        if (!isMounted) {
          return;
        }

        setApiStatus({
          label: `API ${payload.status.toUpperCase()} - DB ${payload.database?.status || "unknown"}`,
          tone: "ready"
        });
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setApiStatus({
          label: "API offline - transforms disabled",
          tone: "error"
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const setError = useCallback((message) => {
    dispatch({ type: CIPHER_ACTIONS.REQUEST_ERROR, payload: message });
  }, [dispatch]);

  const handlePaste = useCallback(async () => {
    if (navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText();
        dispatch({ type: CIPHER_ACTIONS.SET_INPUT, payload: text });
        return;
      } catch {
        // Fall back to manual input prompt when browser clipboard permissions block reads.
      }
    }

    const pastedText = window.prompt("Paste your input text below:", "");

    if (pastedText !== null) {
      dispatch({ type: CIPHER_ACTIONS.SET_INPUT, payload: pastedText });
      return;
    }

    setError("Clipboard paste canceled.");
  }, [dispatch, setError]);

  const handleCopyOutput = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(state.output);
    } catch {
      setError("Clipboard copy failed. Select the output and copy manually.");
    }
  }, [setError, state.output]);

  const inputActions = useMemo(() => [
    {
      label: "Paste",
      disabled: state.isLoading,
      onClick: handlePaste
    },
    {
      label: "Clear",
      disabled: state.isLoading,
      onClick: () => dispatch({ type: CIPHER_ACTIONS.SET_INPUT, payload: "" })
    }
  ], [handlePaste, state.isLoading]);

  const outputActions = useMemo(() => [
    {
      label: "Copy",
      disabled: state.output.length === 0 || state.isLoading,
      onClick: handleCopyOutput
    },
    {
      label: "Reset",
      disabled: state.isLoading,
      onClick: () => dispatch({ type: CIPHER_ACTIONS.RESET })
    }
  ], [handleCopyOutput, state.isLoading, state.output.length]);

  const hasInput = Array.from(state.input).length > 0;
  const transformDisabled = state.isLoading || apiStatus.tone === "error";

  return (
    <main className="enigma-app neo-page">
      <section className="enigma-frame neo-container" aria-labelledby="enigma-title">
        <header className="enigma-topbar">
          <div className="enigma-brand" aria-label="Enigma app">
            <span className="enigma-brand-mark" aria-hidden="true">E</span>
            <h1 id="enigma-title">Enigma App</h1>
          </div>

          <div className="enigma-status-wrap" aria-label="API status">
            <span className={`enigma-api-status is-${apiStatus.tone}`}>{apiStatus.label}</span>
          </div>
        </header>

        {state.error ? (
          <div className="enigma-error-banner" role="alert">
            <strong>API notice</strong>
            <span>{state.error}</span>
            <button
              type="button"
              className="interactive-surface icon-only size-sm variant-secondary"
              aria-label="Dismiss notice"
              onClick={() => dispatch({ type: CIPHER_ACTIONS.DISMISS_ERROR })}
            >
              {"\u00D7"}
            </button>
          </div>
        ) : null}

        <div className="enigma-grid">
          <section className="enigma-column enigma-column-left" aria-label="Input controls">
            <MessagePanel
              id="input-message"
              title="Input Message"
              value={state.input}
              disabled={state.isLoading}
              onChange={(value) => dispatch({ type: CIPHER_ACTIONS.SET_INPUT, payload: value })}
              actions={inputActions}
            />
          </section>

          <section className="enigma-column enigma-column-center" aria-label="Cipher visualization and transform controls">
            <CipherWheel
              meta={state.meta}
              spinTick={state.transformCount}
            />
            <TransformActions
              isEncrypting={state.meta?.mode === "encrypt"}
              isLoading={state.isLoading}
              hasInput={hasInput && !transformDisabled}
              onRun={runTransform}
            />
          </section>

          <section className="enigma-column enigma-column-right" aria-label="Output controls">
            <MessagePanel
              id="output-message"
              title="Output Message"
              value={state.output}
              readOnly
              tone="output"
              actions={outputActions}
            />
          </section>
        </div>
      </section>
    </main>
  );
}

export default CipherWorkspace;

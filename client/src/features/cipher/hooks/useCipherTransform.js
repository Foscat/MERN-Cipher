import { useCallback } from "react";
import { transformCipher } from "../services/cipherApi";
import { CIPHER_ACTIONS, normalizeCipherInput } from "../state/cipherReducer";

const DEFAULT_ALPHABET_ID = "enigma-legacy";
const AUTO_MODE = "auto";

function hasTransformableInput(text) {
  return Array.from(String(text ?? "")).length > 0;
}

/**
 * Runs Enigma transforms through the Express API only.
 * The React client intentionally contains no cipher fallback logic.
 */
function useCipherTransform({ state, dispatch }) {
  const runTransform = useCallback(async () => {
    const text = normalizeCipherInput(state.input);

    if (!hasTransformableInput(text)) {
      dispatch({
        type: CIPHER_ACTIONS.REQUEST_ERROR,
        payload: "Enter a message before running the cipher."
      });
      return;
    }

    dispatch({ type: CIPHER_ACTIONS.REQUEST_START });

    try {
      const response = await transformCipher({
        mode: AUTO_MODE,
        text,
        alphabetId: DEFAULT_ALPHABET_ID
      });

      const data = response?.data;

      dispatch({
        type: CIPHER_ACTIONS.REQUEST_SUCCESS,
        payload: {
          result: data?.result || "",
          meta: {
            ...data?.meta,
            requestedMode: AUTO_MODE,
            inputLength: data?.inputLength,
            outputLength: data?.outputLength
          }
        }
      });
    } catch (error) {
      dispatch({
        type: CIPHER_ACTIONS.REQUEST_ERROR,
        payload: error?.message || "The cipher API could not transform this message."
      });
    }
  }, [dispatch, state.input]);

  return { runTransform };
}

export default useCipherTransform;

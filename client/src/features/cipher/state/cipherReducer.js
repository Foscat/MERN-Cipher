export const CIPHER_ACTIONS = Object.freeze({
  SET_INPUT: "SET_INPUT",
  SET_OUTPUT: "SET_OUTPUT",
  REQUEST_START: "REQUEST_START",
  REQUEST_SUCCESS: "REQUEST_SUCCESS",
  REQUEST_ERROR: "REQUEST_ERROR",
  DISMISS_ERROR: "DISMISS_ERROR",
  RESET: "RESET"
});

export const MAX_MESSAGE_LENGTH = 1000;
const ENCRYPTION_TAG_CANDIDATE_PATTERN = /\[[A-Z]{3}\]\[[A-Z]{2}\]\s*$/u;
const NEWLINE_VARIANTS_PATTERN = /\r\n|[\r\u0085\u2028\u2029]/gu;

export const initialCipherState = {
  input: "The future belongs to\nthose who encrypt it.",
  output: "Aol mbas Ivspuna av\navosl dvv lijdywa pw.",
  transformCount: 0,
  isLoading: false,
  error: null,
  meta: {
    alphabetLabel: "English + Cyrillic",
    version: "EN_V3",
    mode: "encrypt",
    requestedMode: "auto",
    shift: 7,
    status: "Ready"
  }
};

export function normalizeCipherInput(value) {
  return String(value ?? "").replace(NEWLINE_VARIANTS_PATTERN, "\n");
}

function clampText(value) {
  return Array.from(normalizeCipherInput(value)).slice(0, MAX_MESSAGE_LENGTH).join("");
}

function resolveAutoMode(text) {
  const source = String(text ?? "").replace(/\s+$/u, "");
  return ENCRYPTION_TAG_CANDIDATE_PATTERN.test(source) ? "decrypt" : "encrypt";
}

export function cipherReducer(state, action) {
  switch (action.type) {
    case CIPHER_ACTIONS.SET_INPUT: {
      const input = clampText(action.payload);
      const autoMode = resolveAutoMode(input);

      return {
        ...state,
        input,
        meta: {
          ...state.meta,
          requestedMode: "auto",
          mode: autoMode,
        },
        error: null
      };
    }

    case CIPHER_ACTIONS.SET_OUTPUT:
      return {
        ...state,
        output: clampText(action.payload),
        error: null
      };

    case CIPHER_ACTIONS.REQUEST_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case CIPHER_ACTIONS.REQUEST_SUCCESS:
      return {
        ...state,
        isLoading: false,
        error: null,
        transformCount: state.transformCount + 1,
        output: clampText(action.payload?.result ?? state.output),
        meta: action.payload?.meta ?? state.meta
      };

    case CIPHER_ACTIONS.REQUEST_ERROR:
      return {
        ...state,
        isLoading: false,
        error: action.payload || "Something went wrong."
      };

    case CIPHER_ACTIONS.DISMISS_ERROR:
      return {
        ...state,
        error: null
      };

    case CIPHER_ACTIONS.RESET:
      return initialCipherState;

    default:
      return state;
  }
}

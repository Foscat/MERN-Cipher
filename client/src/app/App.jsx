import CipherWorkspace from "../features/cipher/components/CipherWorkspace";
import AppProviders from "./AppProviders";
import "../reset.css";
import "../styles/enigma-theme.css";
import "../styles/enigma-layout.css";
import "../styles/enigma-wheel.css";

function App() {
  return (
    <AppProviders>
      <CipherWorkspace />
    </AppProviders>
  );
}

export default App;

import React from "react";
import { createRoot } from "react-dom/client";
import "rsuite/dist/rsuite.min.css";
import "ui-style-kit-css/neumorphism";
import "interactive-surface-css";
import App from "./App";

const root = createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

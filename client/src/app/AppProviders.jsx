import { useEffect } from "react";
import { CustomProvider } from "rsuite";

const ROOT_DATA_ATTRIBUTES = {
  ui: "neumorphism",
  theme: "graphite-cyan",
  mode: "dark"
};

function AppProviders({ children }) {
  useEffect(() => {
    const root = document.documentElement;

    Object.entries(ROOT_DATA_ATTRIBUTES).forEach(([key, value]) => {
      root.dataset[key] = value;
      document.body.dataset[key] = value;
    });
  }, []);

  return <CustomProvider theme="dark">{children}</CustomProvider>;
}

export default AppProviders;

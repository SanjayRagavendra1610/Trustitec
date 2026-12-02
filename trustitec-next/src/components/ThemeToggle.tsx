"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "trustitec-theme";

interface ThemeToggleProps {
  extraClass?: string;
  withLabel?: boolean;
}

export default function ThemeToggle({ extraClass = "", withLabel = false }: ThemeToggleProps) {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const syncFromDom = () => {
      setIsLight(document.documentElement.classList.contains("tt-light"));
    };
    syncFromDom();
    window.addEventListener("trustitec-theme-change", syncFromDom);
    return () => window.removeEventListener("trustitec-theme-change", syncFromDom);
  }, []);

  const handleToggle = () => {
    const root = document.documentElement;
    const nextIsLight = !root.classList.contains("tt-light");
    if (nextIsLight) {
      root.classList.add("tt-light");
      root.setAttribute("data-theme", "light");
    } else {
      root.classList.remove("tt-light");
      root.setAttribute("data-theme", "dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, nextIsLight ? "light" : "dark");
    } catch {
      // ignore storage errors
    }
    setIsLight(nextIsLight);
    window.dispatchEvent(new Event("trustitec-theme-change"));
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`tt-theme-toggle${extraClass ? ` ${extraClass}` : ""}`}
      aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
      title={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
      aria-pressed={isLight}
    >
      <i className={isLight ? "fa-regular fa-moon" : "fa-regular fa-sun-bright"} />
      {withLabel && <span className="tt-theme-label">{isLight ? "Dark" : "Light"}</span>}
    </button>
  );
}

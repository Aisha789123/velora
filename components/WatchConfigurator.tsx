"use client";

import { useEffect, useState } from "react";
import { WatchStage } from "./WatchStage";
import { defaultConfiguration, getOption, optionGroups, readConfiguration, watchOptions } from "./watch-data";
import type { Configuration } from "./watch-data";

const optionLabels = { finish: "Case finish", dial: "Dial", strap: "Strap" };
const storageKey = "velora-meridian";

export function WatchConfigurator() {
  const [configuration, setConfiguration] = useState<Configuration>(defaultConfiguration);
  const [rotation, setRotation] = useState(0);
  const [inspection, setInspection] = useState(false);
  const rear = Math.cos(rotation) < 0;
  const [shareLink, setShareLink] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    function restore() {
      const locationOptions = new URLSearchParams(window.location.search);
      let saved = "";
      try { saved = localStorage.getItem(storageKey) ?? ""; } catch { /* Storage can be disabled. */ }
      setConfiguration(readConfiguration(optionGroups.some((group) => locationOptions.has(group)) ? window.location.search : saved));
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function applyConfiguration(next: Configuration) {
    setConfiguration(next);
    setShareLink("");
    setStatus("");
    try { localStorage.setItem(storageKey, new URLSearchParams(next).toString()); } catch { /* The preview works without storage. */ }
    const url = new URL(window.location.href);
    if (optionGroups.some((group) => url.searchParams.has(group))) {
      for (const group of optionGroups) url.searchParams.set(group, next[group]);
      window.history.replaceState(null, "", url);
    }
  }

  async function shareConfiguration() {
    const url = new URL(window.location.href);
    for (const group of optionGroups) url.searchParams.set(group, configuration[group]);
    url.hash = "configure";
    setShareLink(url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      setStatus("Configuration link copied.");
    } catch {
      setStatus("Select the link below to copy it.");
    }
  }

  return (
    <section className="configurator" id="configure" aria-labelledby="configure-title">
      <div className="shell config-grid">
        <div className="config-copy">
          <p className="technical-label">06 / Individuality</p>
          <h2 id="configure-title">The Meridian Studio</h2>
        </div>
        <figure className="config-visual" data-finish={configuration.finish} data-dial={configuration.dial} data-strap={configuration.strap}>
          <div className="studio-stage-label"><span>V01 / MERIDIAN</span><span>{rear ? "CASEBACK / CLASP OPEN" : "DIAL"}</span></div>
          <WatchStage configuration={configuration} rear={rear} angle={rotation} zoom={inspection ? 1.48 : 1} />
          <figcaption>
            <button type="button" onClick={() => setRotation(rotation - Math.PI / 6)} aria-label="Rotate watch left">Rotate left</button>
            <button type="button" onClick={() => setRotation(Math.round(rotation / Math.PI) * Math.PI + Math.PI)}>{rear ? "Show dial" : "Show caseback"}</button>
            <button type="button" onClick={() => setRotation(rotation + Math.PI / 6)} aria-label="Rotate watch right">Rotate right</button>
            <button type="button" aria-pressed={inspection} onClick={() => setInspection(!inspection)}>Inspect</button>
          </figcaption>
        </figure>
        <div className="config-panel">
          <h3>Material selection</h3>
          {optionGroups.map((group) => (
            <fieldset key={group}>
              <legend>{optionLabels[group]}</legend>
              <div className="swatches">
                {watchOptions[group].map((option) => (
                  <label key={option.id} className="swatch">
                    <input type="radio" name={group} value={option.id} checked={configuration[group] === option.id}
                      onChange={() => applyConfiguration({ ...configuration, [group]: option.id })} />
                    <span className="swatch-color" style={{ background: option.color }} />
                    <span className="swatch-name">{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <p className="config-summary" aria-live="polite">{optionGroups.map((group) => getOption(group, configuration[group]).label).join(" · ")}</p>
          <div className="config-actions">
            <button className="action" type="button" onClick={() => void shareConfiguration()}>Share configuration</button>
            <button className="quiet-button" type="button" onClick={() => {
              applyConfiguration(defaultConfiguration);
              setRotation(0);
              setInspection(false);
            }}>Reset</button>
          </div>
          {shareLink && <input className="share-field" aria-label="Configuration link" readOnly value={shareLink} onFocus={(event) => event.currentTarget.select()} />}
          <p role="status" className="config-status">{status}</p>
        </div>
      </div>
    </section>
  );
}

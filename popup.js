(function () {
  const toggle = document.getElementById("toggle-enabled");
  const statusText = document.getElementById("status-text");
  const versionEl = document.getElementById("version");

  function renderState(enabled) {
    toggle.checked = enabled;
    statusText.textContent = enabled ? "已开启" : "已暂停";
    statusText.classList.toggle("paused", !enabled);
  }

  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getManifest) {
    const manifest = chrome.runtime.getManifest();
    if (manifest && manifest.version) {
      versionEl.textContent = "v" + manifest.version;
    }
  }

  const hasStorage =
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.local;

  if (!hasStorage) {
    renderState(true);
    return;
  }

  chrome.storage.local.get({ enabled: true }, (res) => {
    renderState(!res || res.enabled !== false);
  });

  toggle.addEventListener("change", () => {
    const nextEnabled = Boolean(toggle.checked);
    renderState(nextEnabled);
    chrome.storage.local.set({ enabled: nextEnabled });
  });
})();

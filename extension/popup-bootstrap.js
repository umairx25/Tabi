if (window.top === window.self) {
  document.documentElement.classList.add("extension-popup");
}
if (chrome.runtime.getManifest().browser_specific_settings?.gecko) {
  document.documentElement.classList.add("firefox-popup");
}

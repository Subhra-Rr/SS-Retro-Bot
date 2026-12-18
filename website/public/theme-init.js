/* global document */
(() => {
  try {
    const saved = localStorage.getItem("ss-retro-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", saved === "light" ? "#f6f5f1" : "#111113");
      return;
    }
  } catch {
    /* Storage optional */
  }
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  const minutes = hour * 60 + minute;
  const light = minutes >= 420 && minutes < 960;
  document.documentElement.dataset.theme = light ? "light" : "dark";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", light ? "#f6f5f1" : "#111113");
})();

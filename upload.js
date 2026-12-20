const csvFileInput = document.getElementById("csvFile");
const statusEl = document.getElementById("status");

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim() !== "");
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  const nameIdx = headers.indexOf("name");
  const emailIdx = headers.indexOf("email");
  if (nameIdx === -1 || emailIdx === -1) return [];

  return lines.slice(1).map(line => {
    const cols = line.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    return { name: cols[nameIdx] || "", email: cols[emailIdx] || "" };
  }).filter(row => row.name && row.email);
}

csvFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const rows = parseCSV(ev.target.result);
    if (rows.length === 0) {
      statusEl.textContent = "Invalid CSV: need 'name' and 'email' headers and at least 1 row.";
      return;
    }
    chrome.storage.local.set({
      rows,
      currentIndex: 0,
      running: false,
      logs: [`Loaded ${rows.length} rows from ${file.name}.`]
    }, () => {
      statusEl.textContent = `Uploaded ${rows.length} rows from ${file.name}. You can close this tab.`;
    });
  };
  reader.readAsText(file);
});

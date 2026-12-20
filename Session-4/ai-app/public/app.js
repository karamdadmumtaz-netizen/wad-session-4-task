const promptInput = document.querySelector("#prompt-input");
const chatForm = document.querySelector("#chat-form");
const systemPrompt = document.querySelector("#system-prompt");
const modelSelect = document.querySelector("#model-select");
const settingsPanel = document.querySelector("#settings-panel");
const modelDescriptions = {
  "gemini-2.5-flash": "A quick, capable everyday companion",
  "gemini-2.5-flash-lite": "A speedy helper for lighter tasks",
  "gemini-2.5-pro": "Extra depth for more complex ideas",
};

function resizePrompt() {
  if (!promptInput) return;
  promptInput.style.height = "auto";
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 120)}px`;
}

function updateCharacterCount() {
  const count = document.querySelector("#char-count");
  if (count && systemPrompt) count.textContent = `${systemPrompt.value.length} / 4000`;
}

function updateModelDescription() {
  const description = document.querySelector("#model-description");
  if (description && modelSelect) description.textContent = modelDescriptions[modelSelect.value] || "Your selected Gemini model";
}

promptInput?.addEventListener("input", resizePrompt);
promptInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    if (promptInput.value.trim()) chatForm.requestSubmit();
  }
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    promptInput.value = button.dataset.prompt || "";
    resizePrompt();
    promptInput.focus();
  });
});

document.querySelector("#new-chat")?.addEventListener("click", () => {
  if (document.querySelector(".message-group")) {
    document.querySelector("#prompt-input")?.focus();
    document.querySelector(".composer-wrap")?.scrollIntoView({ behavior: "smooth", block: "end" });
    return;
  }
  promptInput?.focus();
});

document.querySelector("#settings-toggle")?.addEventListener("click", () => {
  settingsPanel?.classList.toggle("open");
});
document.querySelector("#settings-close")?.addEventListener("click", () => {
  settingsPanel?.classList.remove("open");
});
document.addEventListener("click", (event) => {
  if (window.innerWidth <= 820 && settingsPanel?.classList.contains("open") &&
      !settingsPanel.contains(event.target) && !event.target.closest("#settings-toggle")) {
    settingsPanel.classList.remove("open");
  }
});

systemPrompt?.addEventListener("input", updateCharacterCount);
modelSelect?.addEventListener("change", updateModelDescription);
updateCharacterCount();
updateModelDescription();

chatForm?.addEventListener("submit", (event) => {
  if (!promptInput.value.trim()) {
    event.preventDefault();
    promptInput.focus();
    return;
  }
  document.querySelector("#selected-model").value = modelSelect.value;
  document.querySelector("#selected-system-prompt").value = systemPrompt.value;
  const button = chatForm.querySelector(".send-button");
  button.disabled = true;
  button.querySelector(".send-label").textContent = "Thinking…";
});

document.querySelector(".notice-close")?.addEventListener("click", () => {
  document.querySelector(".notice")?.remove();
});

document.querySelectorAll(".ai.markdown-body").forEach((element) => {
  if (window.marked && window.DOMPurify) {
    element.innerHTML = window.DOMPurify.sanitize(window.marked.parse(element.textContent));
  }
});

if (window.location.hash === "#latest") {
  document.querySelector("#latest")?.scrollIntoView({ block: "start" });
}

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    promptInput?.focus();
  }
});

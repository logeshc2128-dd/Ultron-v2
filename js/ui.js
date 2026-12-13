// ULTRON v2.0 — js/ui.js
// Responsibility: the only module that touches the response/history DOM.
// Safety rule: every piece of user-originated or app-generated text is
// written with textContent, never innerHTML and never eval/Function.
// Links are set via the `.href` property (not string-concatenated
// markup), and external https links always get rel="noopener".
(function (global) {
  "use strict";

  function renderResponse(messageEl, actionsEl, response) {
    var message = response.message;
    var actions = response.actions || [];
    var level = response.level || "info";

    messageEl.textContent = message;
    messageEl.dataset.level = level;

    // Clearing with innerHTML = "" is safe (no user content involved).
    actionsEl.innerHTML = "";
    actions.forEach(function (action) {
      var a = document.createElement("a");
      a.className = "action-btn";
      a.textContent = action.label;
      a.href = action.href;
      if (action.href.indexOf("https://") === 0) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      actionsEl.appendChild(a);
    });
  }

  function renderHistory(listEl, entries) {
    listEl.innerHTML = "";

    if (!entries.length) {
      var empty = document.createElement("li");
      empty.className = "history-empty";
      empty.textContent = "No commands yet.";
      listEl.appendChild(empty);
      return;
    }

    entries.forEach(function (entry) {
      var li = document.createElement("li");
      li.className = "history-item";

      var inputEl = document.createElement("div");
      inputEl.className = "history-input";
      inputEl.textContent = entry.input;

      var messageEl = document.createElement("div");
      messageEl.className = "history-message";
      messageEl.textContent = entry.message;

      var timeEl = document.createElement("div");
      timeEl.className = "history-time";
      timeEl.textContent = new Date(entry.time).toLocaleString();

      li.appendChild(inputEl);
      li.appendChild(messageEl);
      li.appendChild(timeEl);
      listEl.appendChild(li);
    });
  }

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.ui = {
    renderResponse: renderResponse,
    renderHistory: renderHistory
  };
})(typeof window !== "undefined" ? window : globalThis);

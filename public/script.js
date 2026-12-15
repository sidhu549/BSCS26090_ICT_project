const chatViewport = document.getElementById("chat-viewport");
const welcomeScreen = document.getElementById("welcome-screen");
const messagesEl = document.getElementById("messages");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat-btn");
const sessionListEl = document.getElementById("session-list");
const chatTitleEl = document.getElementById("chat-title");

const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const menuToggleBtn = document.getElementById("menu-toggle");
const sidebarCloseBtn = document.getElementById("sidebar-close");

const sessions = [];
let activeSessionId = null;
let isSending = false;

function createSession() {
  const session = {
    id: crypto.randomUUID(),
    title: "New Voyage",
    messages: []
  };
  sessions.unshift(session);
  return session;
}

function getActiveSession() {
  return sessions.find((s) => s.id === activeSessionId);
}

function scrollToBottom() {
  chatViewport.scrollTop = chatViewport.scrollHeight;
}

function updateSendButtonState() {
  sendBtn.disabled = isSending || messageInput.value.trim().length === 0;
}

function autoResizeInput() {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + "px";
  updateSendButtonState();
}

function openSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("open");
  menuToggleBtn.setAttribute("aria-expanded", "true");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("open");
  menuToggleBtn.setAttribute("aria-expanded", "false");
}

function createBotAvatar() {
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.setAttribute("aria-hidden", "true");

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "22");
  svg.setAttribute("height", "22");
  svg.setAttribute("viewBox", "0 0 36 36");
  svg.setAttribute("fill", "none");

  const bone1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
  bone1.setAttribute("x1", "7");
  bone1.setAttribute("y1", "27");
  bone1.setAttribute("x2", "29");
  bone1.setAttribute("y2", "12");
  bone1.setAttribute("stroke", "#f4e6c8");
  bone1.setAttribute("stroke-width", "2.4");
  bone1.setAttribute("stroke-linecap", "round");

  const bone2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
  bone2.setAttribute("x1", "29");
  bone2.setAttribute("y1", "27");
  bone2.setAttribute("x2", "7");
  bone2.setAttribute("y2", "12");
  bone2.setAttribute("stroke", "#f4e6c8");
  bone2.setAttribute("stroke-width", "2.4");
  bone2.setAttribute("stroke-linecap", "round");

  const skull = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  skull.setAttribute("cx", "18");
  skull.setAttribute("cy", "19.5");
  skull.setAttribute("r", "6.2");
  skull.setAttribute("fill", "#f8fafc");

  const jaw = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  jaw.setAttribute("x", "14.6");
  jaw.setAttribute("y", "23.4");
  jaw.setAttribute("width", "6.8");
  jaw.setAttribute("height", "3.8");
  jaw.setAttribute("rx", "1.6");
  jaw.setAttribute("fill", "#f8fafc");

  const eyeL = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  eyeL.setAttribute("cx", "15.7");
  eyeL.setAttribute("cy", "19.8");
  eyeL.setAttribute("r", "1.4");
  eyeL.setAttribute("fill", "#091529");

  const eyeR = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  eyeR.setAttribute("cx", "20.3");
  eyeR.setAttribute("cy", "19.8");
  eyeR.setAttribute("r", "1.4");
  eyeR.setAttribute("fill", "#091529");

  const crown = document.createElementNS("http://www.w3.org/2000/svg", "path");
  crown.setAttribute("d", "M10.5 14.2C10.5 9.6 13.8 6.8 18 6.8C22.2 6.8 25.5 9.6 25.5 14.2H10.5Z");
  crown.setAttribute("fill", "#fbbf24");

  const band = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  band.setAttribute("x", "10.7");
  band.setAttribute("y", "12.4");
  band.setAttribute("width", "14.6");
  band.setAttribute("height", "2.2");
  band.setAttribute("fill", "#dc2626");

  const brim = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
  brim.setAttribute("cx", "18");
  brim.setAttribute("cy", "14.9");
  brim.setAttribute("rx", "10.8");
  brim.setAttribute("ry", "2.4");
  brim.setAttribute("fill", "#f59e0b");

  svg.append(bone1, bone2, skull, jaw, eyeL, eyeR, crown, band, brim);
  avatar.appendChild(svg);
  return avatar;
}

function createCopyAction(textGetter) {
  const actions = document.createElement("div");
  actions.className = "bubble-actions";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-btn";
  copyBtn.textContent = "Copy";

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(textGetter());
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1500);
    } catch {
      copyBtn.textContent = "Failed";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1500);
    }
  });

  actions.appendChild(copyBtn);
  return actions;
}

function buildMessageElement(role, text, isError = false) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "bot") {
    row.appendChild(createBotAvatar());
  }

  const wrap = document.createElement("div");
  wrap.className = "bubble-wrap";

  const crewLabel = document.createElement("span");
  crewLabel.className = "crew-label";
  crewLabel.textContent = role === "user" ? "Captain" : "Crew Navigator";
  wrap.appendChild(crewLabel);

  const bubble = document.createElement("div");
  bubble.className = "bubble" + (isError ? " is-error" : "");
  bubble.textContent = text;

  wrap.appendChild(bubble);

  if (role === "bot" && !isError) {
    wrap.appendChild(createCopyAction(() => bubble.textContent));
  }

  row.appendChild(wrap);
  return { row, wrap, bubble };
}

function createLoadingBubble() {
  const row = document.createElement("div");
  row.className = "message-row bot";
  row.appendChild(createBotAvatar());

  const wrap = document.createElement("div");
  wrap.className = "bubble-wrap";

  const crewLabel = document.createElement("span");
  crewLabel.className = "crew-label";
  crewLabel.textContent = "Crew Navigator";
  wrap.appendChild(crewLabel);

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";

  const dots = document.createElement("div");
  dots.className = "typing-dots";
  dots.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i++) {
    dots.appendChild(document.createElement("span"));
  }

  const label = document.createElement("span");
  label.className = "typing-label";
  label.textContent = "Charting the Grand Line...";

  indicator.appendChild(dots);
  indicator.appendChild(label);
  bubble.appendChild(indicator);
  wrap.appendChild(bubble);
  row.appendChild(wrap);

  return { row, wrap, bubble };
}

function renderSidebar() {
  sessionListEl.innerHTML = "";

  sessions.forEach((session) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "session-item" + (session.id === activeSessionId ? " active" : "");

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("width", "15");
    icon.setAttribute("height", "15");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "9");
    const needle = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    needle.setAttribute("points", "15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5");
    icon.appendChild(circle);
    icon.appendChild(needle);

    const titleSpan = document.createElement("span");
    titleSpan.className = "session-item-title";
    titleSpan.textContent = session.title;

    btn.appendChild(icon);
    btn.appendChild(titleSpan);

    btn.addEventListener("click", () => {
      if (isSending) return;
      switchSession(session.id);
      closeSidebar();
    });

    sessionListEl.appendChild(btn);
  });
}

function renderActiveSession() {
  const session = getActiveSession();
  if (!session) return;

  chatTitleEl.textContent = session.title;
  messagesEl.innerHTML = "";

  if (session.messages.length === 0) {
    welcomeScreen.classList.remove("hidden");
  } else {
    welcomeScreen.classList.add("hidden");
    session.messages.forEach((msg) => {
      const { row } = buildMessageElement(msg.role, msg.text, msg.isError);
      messagesEl.appendChild(row);
    });
    scrollToBottom();
  }

  renderSidebar();
}

function switchSession(sessionId) {
  activeSessionId = sessionId;
  renderActiveSession();
  messageInput.focus();
}

function startNewChat() {
  if (isSending) return;
  const current = getActiveSession();
  if (current && current.messages.length === 0) {
    closeSidebar();
    messageInput.focus();
    return;
  }
  const session = createSession();
  switchSession(session.id);
  closeSidebar();
}

async function sendMessage(presetText = null) {
  const rawText = presetText !== null ? presetText : messageInput.value;
  const message = rawText.trim();
  if (!message || isSending) return;

  const session = getActiveSession();
  if (!session) return;

  if (session.messages.length === 0) {
    session.title = message.length > 36 ? message.slice(0, 36) + "..." : message;
    chatTitleEl.textContent = session.title;
    welcomeScreen.classList.add("hidden");
    renderSidebar();
  }

  session.messages.push({ role: "user", text: message, isError: false });
  const userEl = buildMessageElement("user", message);
  messagesEl.appendChild(userEl.row);

  if (presetText === null) {
    messageInput.value = "";
    autoResizeInput();
  }

  isSending = true;
  updateSendButtonState();

  const loadingEl = createLoadingBubble();
  messagesEl.appendChild(loadingEl.row);
  scrollToBottom();

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: message,
        session_id: session.id
      })
    });

    if (!response.ok) {
      throw new Error("Server error " + response.status);
    }

    const data = await response.json();
    const answerText = data.answer || "No response received.";

    loadingEl.bubble.textContent = answerText;
    loadingEl.wrap.appendChild(createCopyAction(() => loadingEl.bubble.textContent));
    session.messages.push({ role: "bot", text: answerText, isError: false });
  } catch (error) {
    const errorText = "Error: " + error.message;
    loadingEl.bubble.classList.add("is-error");
    loadingEl.bubble.textContent = errorText;
    session.messages.push({ role: "bot", text: errorText, isError: true });
  } finally {
    isSending = false;
    updateSendButtonState();
    scrollToBottom();
    messageInput.focus();
  }
}

/* ---------------- Event Listeners ---------------- */
messageInput.addEventListener("input", autoResizeInput);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

sendBtn.addEventListener("click", () => sendMessage());
newChatBtn.addEventListener("click", startNewChat);

menuToggleBtn.addEventListener("click", openSidebar);
sidebarCloseBtn.addEventListener("click", closeSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);

document.querySelectorAll(".prompt-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const prompt = chip.getAttribute("data-prompt");
    if (prompt) sendMessage(prompt);
  });
});

/* ---------------- Initialize ---------------- */
const initialSession = createSession();
activeSessionId = initialSession.id;
renderActiveSession();
updateSendButtonState();

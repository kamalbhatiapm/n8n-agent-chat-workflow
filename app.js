const fileInput    = document.getElementById('file-input');
const docEmpty     = document.getElementById('doc-empty');
const docLoaded    = document.getElementById('doc-loaded');
const docFilename  = document.getElementById('doc-filename');
const docFilesize  = document.getElementById('doc-filesize');
const pdfFrame     = document.getElementById('pdf-frame');
const chatInput    = document.getElementById('chat-input');
const sendBtn      = document.getElementById('send-btn');
const chatMessages = document.getElementById('chat-messages');
const statusDot    = document.getElementById('status-dot');
const statusLabel  = document.getElementById('status-label');
const composerHint = document.getElementById('composer-hint');
const suggestions  = document.getElementById('suggestions');

const WEBHOOK_URL = 'https://cfalcon.app.n8n.cloud/webhook/fa08121f-ebc7-4b37-9228-1a2b541ec359';

let currentFile = null;

// ── Timestamps ──
function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

document.querySelectorAll('.msg-time[data-time="now"]').forEach(el => {
  el.textContent = formatTime(new Date());
});

// ── File Upload ──
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file || file.type !== 'application/pdf') return;

  currentFile = file;

  const url = URL.createObjectURL(file);
  pdfFrame.src = url + '#toolbar=0&navpanes=0&scrollbar=1&view=FitH';

  docFilename.textContent = file.name;
  docFilesize.textContent = formatSize(file.size);

  docEmpty.classList.add('hidden');
  docLoaded.classList.remove('hidden');

  unlockChat(file.name);
});

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function unlockChat(filename) {
  chatInput.disabled = false;
  sendBtn.disabled   = false;

  statusDot.classList.add('ready');
  statusLabel.textContent = 'Ready';
  composerHint.textContent = 'Ask anything about the contract';

  appendMessage('assistant', `I've loaded "${filename}". What would you like to know?`);
  chatInput.focus();
}

// ── Suggestion chips ──
suggestions.addEventListener('click', (e) => {
  const chip = e.target.closest('.suggestion-chip');
  if (!chip || chip.disabled) return;
  chatInput.value = chip.dataset.q;
  autoResize();
  chatInput.focus();
  sendMessage();
});

// ── Send ──
async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text || sendBtn.disabled) return;

  appendMessage('user', text);
  chatInput.value = '';
  autoResize();
  sendBtn.disabled = true;
  disableChips();

  const typingId = showTyping();

  try {
    const body = new FormData();
    body.append('message', text);
    if (currentFile) body.append('file', currentFile, currentFile.name);

    const res = await fetch(WEBHOOK_URL, { method: 'POST', body });

    if (!res.ok) throw new Error(`Webhook returned ${res.status}`);

    const reply = await parseReply(res);
    removeEl(typingId);
    appendMessage('assistant', reply);
  } catch (err) {
    removeEl(typingId);
    appendMessage('assistant', `Something went wrong: ${err.message}. Please try again.`);
  } finally {
    sendBtn.disabled = false;
    chatInput.focus();
  }
}

// Extract text from whatever the webhook returns (JSON or plain text)
async function parseReply(res) {
  const contentType = res.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const json = await res.json();
    // Accept common envelope shapes
    return (
      json?.output   ??
      json?.reply    ??
      json?.message  ??
      json?.text     ??
      json?.response ??
      JSON.stringify(json)
    );
  }

  return (await res.text()).trim() || 'No response received.';
}

sendBtn.addEventListener('click', sendMessage);

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

chatInput.addEventListener('input', autoResize);

function autoResize() {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
}

// ── Chat helpers ──
function appendMessage(role, text) {
  const isAI = role === 'assistant';

  const wrap = document.createElement('div');
  wrap.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = `msg-avatar ${isAI ? 'ai' : 'user-av'}`;
  if (isAI) {
    avatar.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 2C4.24 2 2 4.24 2 7s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm.5 7.5h-1v-4h1v4zm0-5.5h-1V3h1v1z" fill="white"/>
    </svg>`;
  } else {
    avatar.textContent = 'You';
  }

  const body = document.createElement('div');
  body.className = 'msg-body';

  const meta = document.createElement('div');
  meta.className = 'msg-meta';

  const sender = document.createElement('span');
  sender.className = 'msg-sender';
  sender.textContent = isAI ? 'LegalGraph AI' : 'You';

  const time = document.createElement('span');
  time.className = 'msg-time';
  time.textContent = formatTime(new Date());

  meta.appendChild(sender);
  meta.appendChild(time);

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = text;

  body.appendChild(meta);
  body.appendChild(bubble);
  wrap.appendChild(avatar);
  wrap.appendChild(body);

  chatMessages.appendChild(wrap);
  scrollToBottom();
}

function showTyping() {
  const id = 'typing-' + Date.now();
  const wrap = document.createElement('div');
  wrap.className = 'message assistant typing-indicator';
  wrap.id = id;

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar ai';
  avatar.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 2C4.24 2 2 4.24 2 7s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm.5 7.5h-1v-4h1v4zm0-5.5h-1V3h1v1z" fill="white"/>
  </svg>`;

  const body = document.createElement('div');
  body.className = 'msg-body';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';

  body.appendChild(bubble);
  wrap.appendChild(avatar);
  wrap.appendChild(body);
  chatMessages.appendChild(wrap);
  scrollToBottom();
  return id;
}

function disableChips() {
  document.querySelectorAll('.suggestion-chip').forEach(c => c.disabled = true);
}

function removeEl(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

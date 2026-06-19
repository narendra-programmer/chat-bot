/* AuraAI Application Logic - Core Script */

// ==========================================
// 1. Application State Setup
// ==========================================
const state = {
  apiMode: localStorage.getItem('aura_api_mode') || 'mock',
  apiKey: localStorage.getItem('aura_api_key') || '',
  activeTheme: localStorage.getItem('aura_theme') || 'theme-indigo',
  sessions: JSON.parse(localStorage.getItem('aura_sessions')) || [],
  activeSessionId: localStorage.getItem('aura_active_session_id') || null
};

// ==========================================
// 2. DOM Elements Selection
// ==========================================
const appContainer = document.body;
const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menuBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const apiModeSelect = document.getElementById('apiMode');
const apiKeyContainer = document.getElementById('apiKeyContainer');
const apiKeyInput = document.getElementById('apiKey');
const togglePasswordBtn = document.getElementById('togglePasswordBtn');
const saveKeyBtn = document.getElementById('saveKeyBtn');
const themeDots = document.querySelectorAll('.theme-dot');
const historyList = document.getElementById('historyList');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const chatTitle = document.getElementById('chatTitle');
const clearChatBtn = document.getElementById('clearChatBtn');
const chatViewport = document.getElementById('chatViewport');
const welcomeScreen = document.getElementById('welcomeScreen');
const conversationWrapper = document.getElementById('conversationWrapper');
const typingIndicator = document.getElementById('typingIndicator');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const actionPills = document.querySelectorAll('.action-pill');
const welcomePresets = document.querySelectorAll('.preset-trigger');

// ==========================================
// 3. App Initialization
// ==========================================
function init() {
  // Apply active theme
  applyTheme(state.activeTheme);
  
  // Set initial configuration values in DOM
  apiModeSelect.value = state.apiMode;
  apiKeyInput.value = state.apiKey;
  
  // Show/hide API key container based on mode
  toggleApiKeyVisibility(state.apiMode);
  
  // Render chat history
  renderHistory();
  
  // Load current session or welcome screen
  if (state.activeSessionId) {
    loadSession(state.activeSessionId);
  } else {
    showWelcomeScreen();
  }

  updateStatusIndicator();
  setupEventListeners();
  adjustInputHeight();
}

// ==========================================
// 4. Event Listeners Setup
// ==========================================
function setupEventListeners() {
  // Mobile Sidebar Toggle
  menuBtn.addEventListener('click', () => sidebar.classList.add('open'));
  closeSidebarBtn.addEventListener('click', () => sidebar.classList.remove('open'));
  
  // Close sidebar on background click for mobile
  chatViewport.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('open');
    }
  });

  // API Mode change
  apiModeSelect.addEventListener('change', (e) => {
    state.apiMode = e.target.value;
    localStorage.setItem('aura_api_mode', state.apiMode);
    toggleApiKeyVisibility(state.apiMode);
    updateStatusIndicator();
  });

  // Toggle API Key visibility text
  togglePasswordBtn.addEventListener('click', () => {
    const isPassword = apiKeyInput.type === 'password';
    apiKeyInput.type = isPassword ? 'text' : 'password';
    togglePasswordBtn.innerHTML = isPassword 
      ? '<i class="fa-solid fa-eye-slash"></i>' 
      : '<i class="fa-solid fa-eye"></i>';
  });

  // Save API Key
  saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    state.apiKey = key;
    localStorage.setItem('aura_api_key', key);
    alert('API key updated and saved locally!');
    updateStatusIndicator();
  });

  // Theme Pickers
  themeDots.forEach(dot => {
    dot.addEventListener('click', () => {
      themeDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      const selectedTheme = dot.getAttribute('data-theme');
      applyTheme(selectedTheme);
    });
  });

  // Chat Input Interactions
  chatInput.addEventListener('input', () => {
    adjustInputHeight();
    sendBtn.disabled = chatInput.value.trim() === '';
  });

  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  // Send button click
  sendBtn.addEventListener('click', handleSendMessage);

  // Clear Chat action
  clearChatBtn.addEventListener('click', handleClearChat);

  // Preset triggers (welcome cards)
  welcomePresets.forEach(preset => {
    preset.addEventListener('click', () => {
      const prompt = preset.getAttribute('data-prompt');
      chatInput.value = prompt;
      adjustInputHeight();
      sendBtn.disabled = false;
      chatInput.focus();
    });
  });

  // Action pills triggers (bottom)
  actionPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const action = pill.getAttribute('data-preset');
      handlePresetAction(action);
    });
  });
}

// ==========================================
// 5. Core Actions & Handlers
// ==========================================

// Adjust layout height of textarea automatically
function adjustInputHeight() {
  chatInput.style.height = 'auto';
  chatInput.style.height = (chatInput.scrollHeight) + 'px';
}

// Theme Application
function applyTheme(themeName) {
  appContainer.className = ''; // Reset body classes
  appContainer.classList.add(themeName);
  state.activeTheme = themeName;
  localStorage.setItem('aura_theme', themeName);

  // Set visual active state on dots
  themeDots.forEach(dot => {
    if (dot.getAttribute('data-theme') === themeName) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

// Toggle display of API key inputs
function toggleApiKeyVisibility(mode) {
  if (mode === 'gemini') {
    apiKeyContainer.classList.remove('hidden');
  } else {
    apiKeyContainer.classList.add('hidden');
  }
}

// Update connection dots in status bar
function updateStatusIndicator() {
  if (state.apiMode === 'gemini') {
    if (state.apiKey) {
      statusDot.className = 'status-dot green';
      statusText.textContent = 'Live API Active';
    } else {
      statusDot.className = 'status-dot orange';
      statusText.textContent = 'Key Missing';
    }
  } else {
    statusDot.className = 'status-dot green';
    statusText.textContent = 'Sandbox Mode';
  }
}

// ==========================================
// 6. Chat History Management
// ==========================================

function createNewSession(firstPrompt = '') {
  const sessionId = 'session_' + Date.now();
  // Cut first prompt into a title
  const title = firstPrompt.length > 25 
    ? firstPrompt.substring(0, 25) + '...' 
    : firstPrompt || 'New Assistant Chat';
  
  const newSession = {
    id: sessionId,
    title: title,
    messages: []
  };

  state.sessions.unshift(newSession); // Add to beginning
  state.activeSessionId = sessionId;
  
  saveSessionsToLocalStorage();
  renderHistory();
  return newSession;
}

function loadSession(sessionId) {
  const session = state.sessions.find(s => s.id === sessionId);
  if (!session) return;

  state.activeSessionId = sessionId;
  localStorage.setItem('aura_active_session_id', sessionId);

  // Update navbar title
  chatTitle.textContent = session.title;
  
  // Render messages
  welcomeScreen.classList.add('hidden');
  conversationWrapper.innerHTML = '';
  
  session.messages.forEach(msg => {
    renderMessageBubble(msg.sender, msg.text);
  });

  // Highlight active sidebar session item
  renderHistory();
  
  // Scroll to bottom
  chatViewport.scrollTop = chatViewport.scrollHeight;
}

function renderHistory() {
  historyList.innerHTML = '';
  
  if (state.sessions.length === 0) {
    historyList.innerHTML = '<div class="empty-history">No recent chats</div>';
    return;
  }

  state.sessions.forEach(session => {
    const item = document.createElement('div');
    item.className = `history-item ${session.id === state.activeSessionId ? 'active' : ''}`;
    
    // Click on item loads it
    item.addEventListener('click', (e) => {
      // Prevent load trigger if clicking delete button
      if (!e.target.closest('.delete-history-btn')) {
        loadSession(session.id);
        if (window.innerWidth <= 768) {
          sidebar.classList.remove('open');
        }
      }
    });

    const content = document.createElement('div');
    content.className = 'history-item-content';
    content.innerHTML = `<i class="fa-regular fa-message"></i> <span>${session.title}</span>`;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-history-btn';
    deleteBtn.setAttribute('aria-label', 'Delete conversation');
    deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
    deleteBtn.addEventListener('click', () => deleteSession(session.id));

    item.appendChild(content);
    item.appendChild(deleteBtn);
    historyList.appendChild(item);
  });
}

function deleteSession(sessionId) {
  state.sessions = state.sessions.filter(s => s.id !== sessionId);
  
  if (state.activeSessionId === sessionId) {
    if (state.sessions.length > 0) {
      loadSession(state.sessions[0].id);
    } else {
      state.activeSessionId = null;
      localStorage.removeItem('aura_active_session_id');
      showWelcomeScreen();
    }
  }

  saveSessionsToLocalStorage();
  renderHistory();
}

function saveSessionsToLocalStorage() {
  localStorage.setItem('aura_sessions', JSON.stringify(state.sessions));
}

function showWelcomeScreen() {
  chatTitle.textContent = 'New Assistant Chat';
  welcomeScreen.classList.remove('hidden');
  conversationWrapper.innerHTML = '';
  state.activeSessionId = null;
  localStorage.removeItem('aura_active_session_id');
}

function handleClearChat() {
  if (state.activeSessionId) {
    deleteSession(state.activeSessionId);
  } else {
    chatInput.value = '';
    adjustInputHeight();
    sendBtn.disabled = true;
  }
}

// ==========================================
// 7. Message Sending Flow
// ==========================================

async function handleSendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  // Clear input area immediately
  chatInput.value = '';
  adjustInputHeight();
  sendBtn.disabled = true;

  let session = state.sessions.find(s => s.id === state.activeSessionId);
  
  // If no active session, create a new one
  if (!session) {
    session = createNewSession(text);
  }

  // Push user message to state
  session.messages.push({ sender: 'user', text: text });
  saveSessionsToLocalStorage();

  // Hide welcome screen if showing
  welcomeScreen.classList.add('hidden');

  // Render user bubble
  renderMessageBubble('user', text);
  chatViewport.scrollTop = chatViewport.scrollHeight;

  // Render typing indicator loader
  typingIndicator.classList.remove('hidden');
  chatViewport.scrollTop = chatViewport.scrollHeight;

  // Request response from AI
  try {
    let responseText = '';
    if (state.apiMode === 'gemini') {
      responseText = await generateGeminiResponse(session.messages);
    } else {
      responseText = await generateMockResponse(text);
    }

    // Hide loader
    typingIndicator.classList.add('hidden');

    // Save AI response
    session.messages.push({ sender: 'ai', text: responseText });
    saveSessionsToLocalStorage();

    // Render AI bubble
    renderMessageBubble('ai', responseText);
    chatViewport.scrollTop = chatViewport.scrollHeight;

  } catch (error) {
    console.error(error);
    typingIndicator.classList.add('hidden');
    renderMessageBubble('ai', `⚠️ **Error generating response:** ${error.message}. Please verify your API Key and internet connectivity.`);
    chatViewport.scrollTop = chatViewport.scrollHeight;
  }
}

// Dynamic Preset Actions Button Handler
function handlePresetAction(action) {
  const currentText = chatInput.value.trim();
  
  if (!currentText) {
    // Fill placeholder instruction if empty
    switch (action) {
      case 'summarize':
        chatInput.value = 'Summarize the following text concisely:\n\n[Paste your text here]';
        break;
      case 'tone-casual':
        chatInput.value = 'Make the following text sound more casual and friendly:\n\n[Paste your text here]';
        break;
      case 'tone-pro':
        chatInput.value = 'Convert the following text into a professional tone:\n\n[Paste your text here]';
        break;
      case 'fix-grammar':
        chatInput.value = 'Proofread and fix any grammatical errors in this text:\n\n[Paste your text here]';
        break;
    }
    chatInput.focus();
    adjustInputHeight();
    sendBtn.disabled = false;
  } else {
    // Automatically wrap and execute query
    let newPrompt = '';
    switch (action) {
      case 'summarize':
        newPrompt = `Summarize the following text concisely and outline the key takeaways:\n\n"${currentText}"`;
        break;
      case 'tone-casual':
        newPrompt = `Rewrite the following text in a warm, casual, and friendly tone:\n\n"${currentText}"`;
        break;
      case 'tone-pro':
        newPrompt = `Refine the following text to sound highly professional, clear, and business-ready:\n\n"${currentText}"`;
        break;
      case 'fix-grammar':
        newPrompt = `Check and fix spelling or grammar issues in the text below. Highlight corrections:\n\n"${currentText}"`;
        break;
    }
    chatInput.value = newPrompt;
    handleSendMessage();
  }
}

// Render message bubble to viewport DOM
function renderMessageBubble(sender, text) {
  const row = document.createElement('div');
  row.className = `chat-row ${sender}`;
  
  const avatar = document.createElement('div');
  avatar.className = `avatar ${sender}-avatar`;
  avatar.innerHTML = sender === 'user' 
    ? '<i class="fa-solid fa-user"></i>' 
    : '<i class="fa-solid fa-robot"></i>';

  const bubble = document.createElement('div');
  bubble.className = `bubble ${sender}-bubble`;
  
  if (sender === 'ai') {
    // Render formatted markdown for AI responses
    bubble.innerHTML = formatMarkdown(text);
  } else {
    // Direct escape user lines to block scripts injection
    bubble.textContent = text;
    bubble.style.whiteSpace = 'pre-wrap';
  }

  row.appendChild(avatar);
  row.appendChild(bubble);
  conversationWrapper.appendChild(row);
}

// ==========================================
// 8. Markdown Parsing Renderer Engine
// ==========================================
function formatMarkdown(text) {
  // Guard for empty text
  if (!text) return '';
  
  // Escape HTML elements to avoid scripts hijacking
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Code Blocks helper: ```javascript ... ```
  html = html.replace(/```(\w*)\n([\s\S]*?)\n```/g, (match, lang, code) => {
    const uniqueId = 'code_' + Math.random().toString(36).substring(2, 9);
    return `
      <div class="code-container">
        <div class="code-header">
          <span class="code-lang">${lang || 'code'}</span>
          <button class="copy-code-btn" data-clipboard-id="${uniqueId}">
            <i class="fa-regular fa-copy"></i> Copy
          </button>
        </div>
        <pre><code id="${uniqueId}">${code.trim()}</code></pre>
      </div>
    `;
  });

  // Setup click bindings for copy code blocks asynchronously
  setTimeout(() => {
    document.querySelectorAll('.copy-code-btn').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-clipboard-id');
        const codeElement = document.getElementById(id);
        if (codeElement) {
          try {
            await navigator.clipboard.writeText(codeElement.innerText);
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
            btn.style.color = '#10b981';
            setTimeout(() => {
              btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
              btn.style.color = '';
            }, 2000);
          } catch (err) {
            console.error('Failed to copy text: ', err);
          }
        }
      };
    });
  }, 50);

  // Inline styling formats
  // Bold: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // Inline Code: `code`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bullet items lists: * item or - item
  html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');
  
  // Wrap consecutive lists block into <ul> (simplified wrap fallback)
  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');

  // Line spacing to Paragraph tags
  const blocks = html.split('\n\n');
  html = blocks.map(block => {
    const trimmed = block.trim();
    if (trimmed.startsWith('<div class="code-container"') || trimmed.startsWith('<ul>') || trimmed.startsWith('<li>')) {
      return block;
    }
    return `<p>${block.replace(/\n/g, '<br>')}</p>`;
  }).join('');

  return html;
}

// ==========================================
// 9. API Integrations (Live Gemini REST)
// ==========================================

async function generateGeminiResponse(historyMessages) {
  if (!state.apiKey) {
    throw new Error("API Key is missing. Paste your Gemini API key in the sidebar settings & save.");
  }

  // Construct Gemini standard history schema
  // Map local history array to Gemini prompt schema
  const contents = historyMessages.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  // Add system instruction inside the request header parameters or body if needed.
  // In v1beta, we can supply systemInstruction or include it inside user prompts.
  // Let's prepend a system persona prompt to the first user turn if it isn't already there.
  if (contents.length > 0 && contents[0].role === 'user') {
    contents[0].parts[0].text = `System Instruction: You are AuraAI, a premium creative assistant designed with style and intelligence. Keep answers concise, clear, structured, and beautifully formatted in markdown. Now respond to: ${contents[0].parts[0].text}`;
  }

  const apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${state.apiKey}`;

  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ contents: contents })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const message = errData.error?.message || `HTTP error! Status: ${response.status}`;
    throw new Error(message);
  }

  const result = await response.json();
  const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!rawText) {
    throw new Error("Received empty content structure from Google Gemini API.");
  }

  return rawText;
}

// ==========================================
// 10. Intelligent Sandbox Mock API Engine
// ==========================================

function generateMockResponse(prompt) {
  return new Promise((resolve) => {
    // Simulate typical network timing delay
    setTimeout(() => {
      const lower = prompt.toLowerCase();
      
      // Tone Casual trigger
      if (lower.includes('casual') || lower.includes('friendly')) {
        resolve(`Hey there! absolute pleasure to help. Here is the friendly and casual version you asked for:

*   **Original tone:** Too formal/direct
*   **Casual twist:** "Hey! Just wanted to shoot you a quick note to see if you wanted to catch up sometime this week. Let me know what works!"

Let me know if this hits the mark or if you want to dial it down a bit! 😊`);
        return;
      }

      // Tone Professional trigger
      if (lower.includes('professional') || lower.includes('business')) {
        resolve(`Here is the refined, professional version of your text:

> "I am writing to formally request feedback on the initial draft. Please let me know your availability for a brief call to discuss potential updates."

**Key Enhancements Made:**
1.  Removed casual jargon for executive clarity.
2.  Ensured positive, active-voice structuring.
3.  Included a clear action item at the end.`);
        return;
      }

      // Summarize trigger
      if (lower.includes('summarize') || lower.includes('summary')) {
        resolve(`Here is a structured summary of the text provided:

### 📝 Key Takeaways
*   **Core Message:** The primary objective revolves around scaling client-side workflows securely.
*   **API Security:** Storing keys in browser \`localStorage\` provides simple client isolation but should be treated as temporary options compared to robust proxy configurations.
*   **Formatting Perks:** Leveraging clean layouts with Markdown cards boosts readability.

*Generated via AuraAI Sandbox Mode.*`);
        return;
      }

      // Concept / Code Explanations
      if (lower.includes('code') || lower.includes('explain') || lower.includes('javascript') || lower.includes('synchronous')) {
        resolve(`Sure! Here is a simple breakdown of **Synchronous** vs **Asynchronous** behavior.

Think of it like ordering food at a restaurant:
*   **Synchronous (Blocker):** You stand in line, order, and wait *at the register* until the chef cooks your meal. No one else behind you can order.
*   **Asynchronous (Non-Blocker):** You order, get a buzzer, and sit at a table. The cashier can take orders from other customers while the kitchen cooks your food. When your buzzer rings, you pick up your meal!

Here is how we code this in JavaScript:

\`\`\`javascript
// Synchronous (Line by Line)
console.log("1. Place Order");
console.log("2. Wait... Food Ready!"); // Blocked here
console.log("3. Eat food");

// Asynchronous (Callbacks/Promises)
console.log("1. Place Order");
setTimeout(() => {
  console.log("3. Buzzer rings: Food Ready!"); // Runs after timer
}, 2000); 
console.log("2. Chat with friends"); // Runs immediately while waiting!
\`\`\`

Hope this analogy helps you master JavaScript event flows!`);
        return;
      }

      // Travel Plan
      if (lower.includes('travel') || lower.includes('kyoto') || lower.includes('itinerary')) {
        resolve(`Here is your custom travel outline:

### 🌸 5-Day Kyoto, Japan Itinerary

*   **Day 1: Arrival & Historic Higashiyama**
    *   *Morning:* Check-in near Kyoto Station.
    *   *Afternoon:* Stroll through the preserved streets of Gion. Keep an eye out for Geishas!
    *   *Evening:* Dinner at Pontocho Alley alongside the Kamogawa River.
*   **Day 2: The Golden Pavilion & Bamboo Groves**
    *   *Morning:* Visit **Kinkaku-ji** (The Golden Pavilion) early to beat crowds.
    *   *Afternoon:* Train to Arashiyama Bamboo Grove and explore Tenryu-ji Temple.
*   **Day 3: Torii Gates & Sake Tasting**
    *   *Morning:* Hike the thousand red gates of **Fushimi Inari-taisha Shrine**.
    *   *Afternoon:* Tour traditional sake breweries in the Fushimi District.

*Tip: Purchase a local ICOCA card for seamless train rides!*`);
        return;
      }

      // Default sandbox assistant greeting
      resolve(`Thank you for trying out **AuraAI**! 

I am currently running in **Sandbox Mode (Mock API)** because you haven't connected a Google Gemini key yet. 

To enable live, unrestricted AI responses:
1. Open the sidebar configurations on the top left.
2. Select **Google Gemini Live API**.
3. Insert your Gemini API Key and click **Save**.

Otherwise, you are free to play around in the Sandbox! Ask me anything, or try presets like "Summarize" or "Explain Code"!`);
      
    }, 1200); // Realistic AI generation delay
  });
}

// ==========================================
// 10. Run Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', init);

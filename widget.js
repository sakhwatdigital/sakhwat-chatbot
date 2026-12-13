// Chat widget. Add to any website with:
// <script src="https://YOUR-PROJECT.vercel.app/widget.js" defer
//         data-color="#0f4c4a" data-name="Sakhwat Digital"></script>
(function () {
  var script = document.currentScript;
  var API = new URL(script.src).origin + '/api/chat';
  var color = script.getAttribute('data-color') || '#0f4c4a';
  var name = script.getAttribute('data-name') || 'Sakhwat Digital';
  var greeting = script.getAttribute('data-greeting') ||
    'Hi! Ask me about our websites, AI chatbots, or how to get a free website preview.';

  var host = document.createElement('div');
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: 'open' });

  root.innerHTML =
    '<style>' +
    ':host{all:initial}' +
    '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.btn{position:fixed;right:20px;bottom:20px;width:58px;height:58px;border-radius:50%;border:0;background:' + color + ';color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:26px;z-index:2147483000}' +
    '.btn:focus-visible,.send:focus-visible,input:focus-visible{outline:3px solid #f2b705;outline-offset:2px}' +
    '.panel{position:fixed;right:20px;bottom:90px;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;z-index:2147483000}' +
    '.panel.open{display:flex}' +
    '.head{background:' + color + ';color:#fff;padding:14px 16px;font-weight:600;font-size:15px}' +
    '.msgs{flex:1;overflow-y:auto;padding:14px;background:#f5f6f4;display:flex;flex-direction:column;gap:8px}' +
    '.m{max-width:85%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}' +
    '.bot{background:#fff;color:#1c1f1e;align-self:flex-start;border:1px solid #e3e6e3}' +
    '.me{background:' + color + ';color:#fff;align-self:flex-end}' +
    '.row{display:flex;gap:8px;padding:10px;border-top:1px solid #e3e6e3;background:#fff}' +
    'input{flex:1;border:1px solid #cfd4cf;border-radius:10px;padding:10px;font-size:14px;min-width:0}' +
    '.send{border:0;border-radius:10px;background:' + color + ';color:#fff;padding:0 14px;font-size:14px;cursor:pointer}' +
    '.send:disabled{opacity:.5;cursor:default}' +
    '@media (prefers-reduced-motion:no-preference){.panel.open{animation:pop .18s ease-out}@keyframes pop{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}}' +
    '</style>' +
    '<button class="btn" aria-label="Open chat">💬</button>' +
    '<div class="panel" role="dialog" aria-label="Chat">' +
    '<div class="head"></div><div class="msgs" aria-live="polite"></div>' +
    '<div class="row"><input type="text" placeholder="Type your question" maxlength="500" aria-label="Your message">' +
    '<button class="send">Send</button></div></div>';

  var btn = root.querySelector('.btn');
  var panel = root.querySelector('.panel');
  var msgs = root.querySelector('.msgs');
  var input = root.querySelector('input');
  var send = root.querySelector('.send');
  root.querySelector('.head').textContent = name;

  var history = [];
  var busy = false;

  function add(text, who) {
    var d = document.createElement('div');
    d.className = 'm ' + who;
    d.textContent = text; // textContent keeps it safe from injected HTML
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  add(greeting, 'bot');

  btn.addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) input.focus();
  });

  async function submit() {
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    add(text, 'me');
    history.push({ role: 'user', content: text });
    busy = true; send.disabled = true;
    var wait = add('Typing…', 'bot');
    try {
      var r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      var data = await r.json();
      if (!r.ok || !data.reply) throw new Error('bad response');
      wait.textContent = data.reply;
      history.push({ role: 'assistant', content: data.reply });
    } catch (e) {
      wait.textContent = 'Sorry, something went wrong. Please message us on WhatsApp: +1 512 325 6320';
      history.pop();
    }
    busy = false; send.disabled = false;
    msgs.scrollTop = msgs.scrollHeight;
    input.focus();
  }

  send.addEventListener('click', submit);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
})();

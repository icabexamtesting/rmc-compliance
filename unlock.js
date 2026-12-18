'use strict';
(() => {
  const screen = document.getElementById('lockScreen');
  const workspace = document.getElementById('workspace');
  const form = document.getElementById('unlockForm');
  const username = document.getElementById('siteUsername');
  const password = document.getElementById('sitePassword');
  const toggle = document.getElementById('togglePassword');
  const button = document.getElementById('unlockButton');
  const status = document.getElementById('unlockStatus');
  const adminButton = document.getElementById('adminButton');
  const accountBadge = document.getElementById('accountBadge');
  let unlocking = false, signedIn = null;
  const encoder = new TextEncoder();
  function notice(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
  }
  function decode(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
  async function decrypt(name, value) {
    const p = ENCRYPTED_TEMPLATES, config = ACCOUNT_KEYS;
    if (p.version !== 2 || config.version !== 2 || config.iterations !== 600000) throw Error('Unsupported encrypted archive');
    const account = config.accounts.find(a => a.username.toLowerCase() === name.trim().toLowerCase());
    // Run the KDF for unknown usernames too; use the same generic error message.
    const entry = account || config.accounts[0];
    const material = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({name:'PBKDF2', salt:decode(entry.salt), iterations:config.iterations, hash:'SHA-256'}, material, {name:'AES-GCM', length:256}, false, ['decrypt']);
    if (!account) throw Error('Invalid credentials');
    const raw = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:decode(account.iv), additionalData:encoder.encode(`Auditor PAD account v2:${account.username.toLowerCase()}:${account.role}`), tagLength:128}, key, decode(account.wrappedKey)));
    try {
      const templateKey = await crypto.subtle.importKey('raw', raw, {name:'AES-GCM'}, false, ['decrypt']);
      const bytes = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:decode(p.iv), additionalData:encoder.encode('Auditor PAD template pack v2'), tagLength:128}, templateKey, decode(p.data)));
      return {bytes, account:{username:account.username, role:account.role}};
    } finally { raw.fill(0); }
  }
  function hidePassword() {
    password.type = 'password'; toggle.textContent = 'Show'; toggle.setAttribute('aria-pressed','false');
  }
  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-pressed', String(show));
    password.focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (unlocking || !username.value.trim() || !password.value || !window.isSecureContext || !window.crypto?.subtle) return;
    unlocking = true; button.disabled = true; username.disabled = true; password.disabled = true; toggle.disabled = true;
    notice('Signing in and unlocking templates…');
    let result;
    try {
      result = await decrypt(username.value, password.value);
      await loadPack(result.bytes);
      signedIn = result.account;
      accountBadge.textContent = `${signedIn.username} · ${signedIn.role === 'admin' ? 'Administrator' : 'User'}`;
      adminButton.hidden = signedIn.role !== 'admin';
      password.value = ''; username.value = ''; hidePassword();
      screen.hidden = true; workspace.hidden = false; workspace.inert = false;
      document.querySelector('nav button').focus();
    } catch (error) {
      if (result) result.bytes.fill(0);
      pack = null; firm = null; roster = []; customAuditors = []; state = defaults(); signedIn = null;
      adminButton.hidden = true; accountBadge.textContent = '';
      notice('Unable to sign in. Check your username and password and try again.', true);
      password.value = ''; hidePassword();
    } finally {
      unlocking = false; button.disabled = false; username.disabled = false; password.disabled = false; toggle.disabled = false;
      if (!screen.hidden) password.focus();
    }
  });
  adminButton.addEventListener('click', () => {
    if (signedIn?.role !== 'admin') return;
    openDialog('Administrator · Account directory');
    const body = document.getElementById('dialogBody');
    body.append(node('p',{textContent:'10 configured accounts · 1 administrator · 9 users'}));
    const list = node('ul',{className:'account-list'});
    for(const a of ACCOUNT_KEYS.accounts) {
      list.append(node('li',{},[node('strong',{textContent:a.username}),node('span',{className:'account-role',textContent:a.role==='admin'?'Administrator':'User'})]));
    }
    body.append(list,node('p',{className:'account-admin-note',textContent:'Passwords are not displayed or stored in plaintext on the site. This directory is read-only. Account changes require rebuilding and publishing the encrypted configuration; GitHub Pages has no server-side account management or revocation.'}));
  });
  function clearWorkspace() {
    workspace.hidden = true; workspace.inert = true;
    const dialog = document.getElementById('dialog');
    if (dialog.open) dialog.close();
    signedIn = null; adminButton.hidden = true; accountBadge.textContent = '';
    pack = null; firm = null; roster = []; customAuditors = []; state = defaults();
    document.getElementById('formPanel').replaceChildren();
    document.getElementById('actions').replaceChildren();
    document.getElementById('dialogBody').replaceChildren();
  }
  document.getElementById('lockButton').addEventListener('click', () => {
    if (busy) { alert('Document generation is in progress. Try again after it finishes.'); return; }
    if (confirm('Log out of Auditor PAD? Unsaved client information will be cleared. Export your profile first if needed.')) {
      clearWorkspace(); location.reload();
    }
  });
  window.addEventListener('pagehide', () => { workspace.hidden = true; workspace.inert = true; });
  window.addEventListener('pageshow', event => { if (event.persisted) { clearWorkspace(); location.reload(); } });
  if (!window.isSecureContext || !window.crypto?.subtle) {
    notice('Open this website over HTTPS (or localhost for testing). Sign-in requires a secure browser context.', true); return;
  }
  if (typeof ENCRYPTED_TEMPLATES === 'undefined' || typeof ACCOUNT_KEYS === 'undefined' || typeof loadPack !== 'function' || typeof JSZip === 'undefined') {
    notice('Required website files are missing. Check the GitHub deployment.', true); return;
  }
  button.disabled = false;
  notice('Sign in with your assigned account.'); username.focus();
})();

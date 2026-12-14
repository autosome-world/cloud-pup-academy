// ============================================================================
// Google One (Google Drive 5TB) 免費個人雲端同步模組
// 使用 Google Identity Services (GIS) OAuth2 + Drive API v3 (drive.file 最小權限)
// 1. 在使用者的 Google Drive 建立「雲朵小狗學園_學習備份」資料夾
// 2. 同步 cloud-pup-progress.json（換裝、徽章、熟練度、錯題回溯進度）
// 3. 可選備份孩子的手寫算式與練字 PNG 圖檔到 5TB 空間！
// ============================================================================

const FOLDER_NAME = '雲朵小狗學園_學習備份';
const PROGRESS_FILE = 'cloud-pup-progress.json';

class GoogleDriveSync {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = 0;
    this.folderId = null;
  }

  isSignedIn() {
    return Boolean(this.accessToken && Date.now() < this.tokenExpiry);
  }

  async ensureGisLoaded() {
    if (window.google?.accounts?.oauth2) return true;
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => resolve(Boolean(window.google?.accounts?.oauth2));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async connect(clientId) {
    if (!clientId || !clientId.trim()) {
      throw new Error('請先在「家長後台」填入您的 Google OAuth Client ID（設定方式見 README）。');
    }
    const ok = await this.ensureGisLoaded();
    if (!ok) {
      throw new Error('無法載入 Google 登入服務（可能處於離線或預覽沙盒環境），已改用本機自動存檔！');
    }

    return new Promise((resolve, reject) => {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId.trim(),
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (resp) => {
          if (resp.error) {
            reject(new Error(`Google 授權未完成：${resp.error}`));
            return;
          }
          this.accessToken = resp.access_token;
          this.tokenExpiry = Date.now() + (Number(resp.expires_in || 3500) * 1000);
          resolve(true);
        },
      });
      client.requestAccessToken({ prompt: '' });
    });
  }

  async apiFetch(url, options = {}) {
    if (!this.isSignedIn()) throw new Error('Google Drive 尚未連線或登入已過期，請重新點選同步。');
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Google Drive 錯誤 (${res.status})：${text.slice(0, 120)}`);
    }
    return res;
  }

  async ensureFolder() {
    if (this.folderId) return this.folderId;
    const q = encodeURIComponent(`name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    const res = await this.apiFetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`);
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      this.folderId = data.files[0].id;
      return this.folderId;
    }
    const createRes = await this.apiFetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    });
    const folder = await createRes.json();
    this.folderId = folder.id;
    return this.folderId;
  }

  async findProgressFile(folderId) {
    const q = encodeURIComponent(`name='${PROGRESS_FILE}' and '${folderId}' in parents and trashed=false`);
    const res = await this.apiFetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,modifiedTime)`);
    const data = await res.json();
    return data.files?.[0] || null;
  }

  async uploadProgress(stateObj) {
    const folderId = await this.ensureFolder();
    const existing = await this.findProgressFile(folderId);

    // 避免將本地 API Key 同步到雲端 JSON
    const safeClone = JSON.parse(JSON.stringify(stateObj));
    if (safeClone.settings) safeClone.settings.directApiKey = '';

    const metadata = existing
      ? { name: PROGRESS_FILE }
      : { name: PROGRESS_FILE, parents: [folderId] };

    const boundary = 'cloudpup_boundary_2026';
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(safeClone, null, 2)}\r\n` +
      `--${boundary}--`;

    const endpoint = existing
      ? `https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=multipart`
      : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

    await this.apiFetch(endpoint, {
      method: existing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body,
    });
    return true;
  }

  async downloadProgress() {
    const folderId = await this.ensureFolder();
    const existing = await this.findProgressFile(folderId);
    if (!existing) return null;
    const res = await this.apiFetch(`https://www.googleapis.com/drive/v3/files/${existing.id}?alt=media`);
    return await res.json();
  }

  async uploadSnapshotImage(dataUrl, label = 'handwriting') {
    if (!this.isSignedIn() || !dataUrl?.startsWith('data:image/png;base64,')) return null;
    const folderId = await this.ensureFolder();
    const b64 = dataUrl.split(',')[1];
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `${stamp}_${label}.png`;
    const boundary = 'cloudpup_img_2026';
    const metadata = { name: filename, parents: [folderId], mimeType: 'image/png' };
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: image/png\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64}\r\n` +
      `--${boundary}--`;

    const res = await this.apiFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body,
    });
    return await res.json();
  }
}

export const gdrive = new GoogleDriveSync();

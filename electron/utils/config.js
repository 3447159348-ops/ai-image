const fs = require('fs')
const path = require('path')
const { app, safeStorage } = require('electron')

const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json')

const DEFAULT_CONFIG = {
  apiBaseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: '',
  defaultPrompt: '高清写实，消除人物、车辆，4:3',
  defaultRatio: '4:3',
  defaultFormat: 'jpg',
  outputFolder: '',
  concurrency: 1,
  defaultOutputMode: 'clipboard',
}

function encryptApiKey(text) {
  if (!text) return ''
  if (safeStorage.isEncryptionAvailable()) {
    return safeStorage.encryptString(text).toString('base64')
  }
  return text
}

function decryptApiKey(encrypted) {
  if (!encrypted) return ''
  try {
    if (safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(Buffer.from(encrypted, 'base64'))
    }
    return encrypted
  } catch (e) {
    console.error('解密 API key 失败', e)
    return ''
  }
}

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
      const decryptedKey = decryptApiKey(raw.apiKey || '')
      return {
        ...DEFAULT_CONFIG,
        ...raw,
        apiKey: decryptedKey,
        _rawApiKey: decryptedKey === '' ? (raw.apiKey || '') : undefined,
        outputFolder: raw.outputFolder || app.getPath('desktop'),
      }
    }
  } catch (e) {
    console.error('加载配置失败', e)
  }
  return {
    ...DEFAULT_CONFIG,
    outputFolder: app.getPath('desktop'),
  }
}

function saveConfig(config) {
  try {
    const sanitized = {
      ...config,
      concurrency: Math.min(5, Math.max(1, parseInt(config.concurrency, 10) || 1)),
    }
    const apiKeyToSave = sanitized.apiKey || sanitized._rawApiKey || ''
    const toSave = {
      ...sanitized,
      apiKey: encryptApiKey(apiKeyToSave),
    }
    delete toSave._rawApiKey

    fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true })
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(toSave, null, 2))
    return { success: true }
  } catch (e) {
    console.error('保存配置失败', e)
    return { success: false, error: e.message }
  }
}

function isConfigured() {
  const config = loadConfig()
  return !!(config.apiBaseUrl && config.apiKey)
}

module.exports = {
  loadConfig,
  saveConfig,
  isConfigured,
}

const fs = require('fs')
const path = require('path')
const { app } = require('electron')
const crypto = require('crypto')

const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json')
const ALGORITHM = 'aes-256-gcm'
const SECRET = crypto.scryptSync('ai-image-cleaner-v1', 'salt', 32)

const DEFAULT_CONFIG = {
  apiBaseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: '',
  defaultPrompt: '高清写实，消除人物、车辆，4:3',
  defaultRatio: '4:3',
  defaultFormat: 'jpg',
  outputFolder: app.getPath('desktop'),
  concurrency: 1,
  defaultOutputMode: 'clipboard',
}

function encrypt(text) {
  if (!text) return ''
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET, iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag().toString('hex')
  return `${iv.toString('hex')}:${authTag}:${encrypted}`
}

function decrypt(text) {
  if (!text) return ''
  try {
    const [ivHex, authTagHex, encrypted] = text.split(':')
    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET, Buffer.from(ivHex, 'hex'))
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))
    let decrypted = decipher.update(encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    return decrypted
  } catch (e) {
    return ''
  }
}

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
      return {
        ...DEFAULT_CONFIG,
        ...raw,
        apiKey: decrypt(raw.apiKey || ''),
      }
    }
  } catch (e) {
    console.error('加载配置失败', e)
  }
  return { ...DEFAULT_CONFIG }
}

function saveConfig(config) {
  const toSave = {
    ...config,
    apiKey: encrypt(config.apiKey),
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(toSave, null, 2))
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

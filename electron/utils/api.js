const axios = require('axios')
const fs = require('fs')

async function callImageApi({ config, task, retryCount = 0 }) {
  const { apiBaseUrl, apiKey, model, provider } = config

  if (!model) {
    throw new Error('请先在设置中填写模型名')
  }

  const imageDataUrl = buildImageDataUrl(task)
  const size = task.ratio === 'original' ? '1024x1024' : mapRatioToSize(task.ratio)

  const body =
    provider === 'openai'
      ? {
          model,
          prompt: task.prompt,
          image: [imageDataUrl],
          size,
          response_format: 'b64_json',
        }
      : {
          model,
          prompt: task.prompt,
          size,
          extra_body: {
            image: [imageDataUrl],
            response_format: 'b64_json',
          },
        }

  try {
    console.log(`请求 ${provider} API，图片 data URL 长度:`, imageDataUrl.length)
    const res = await axios.post(`${apiBaseUrl}/v1/images/generations`, body, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'AI-Image-Cleaner/1.0',
      },
      timeout: 180000,
    })
    console.log(`${provider} API 响应状态:`, res.status)

    const b64 = await extractBase64FromResponse(res.data)
    if (!b64) throw new Error('API 未返回图片数据')
    return `data:image/png;base64,${b64}`
  } catch (error) {
    console.error(`${provider} API 请求失败:`, error.code, error.message)
    if (error.response) {
      console.error('响应状态:', error.response.status)
      console.error('响应数据:', error.response.data)
    }
    if (retryCount < 2 && isRetryableError(error)) {
      await new Promise((r) => setTimeout(r, 2000 * (retryCount + 1)))
      return callImageApi({ config, task, retryCount: retryCount + 1 })
    }
    throw enrichError(error)
  }
}

function buildImageDataUrl(task) {
  if (task.sourceType === 'file') {
    const buffer = fs.readFileSync(task.source)
    const ext = task.source.split('.').pop().toLowerCase()
    const mime = ext === 'png' ? 'image/png' : 'image/jpeg'
    return `data:${mime};base64,${buffer.toString('base64')}`
  }
  return `data:image/png;base64,${task.source}`
}

async function extractBase64FromResponse(data) {
  // Try OpenAI image generation response format (base64)
  const b64 = data?.data?.[0]?.b64_json
  if (b64) return b64

  // Try OpenAI image generation response format (URL)
  const url = data?.data?.[0]?.url
  if (url) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000 })
      return Buffer.from(res.data, 'binary').toString('base64')
    } catch (e) {
      console.error('下载图片失败', e.message)
      throw new Error('API 返回了图片 URL，但下载失败')
    }
  }

  // Try chat completions with image in content
  const content = data?.choices?.[0]?.message?.content
  if (!content) return null

  // Content might be a base64 string directly
  if (typeof content === 'string' && content.match(/^[A-Za-z0-9+/=]{100,}$/)) {
    return content
  }

  // Content might contain a data URL or markdown image
  const match = content.match(/data:image\/\w+;base64,([A-Za-z0-9+/=]+)/)
  if (match) return match[1]

  return null
}

function mapRatioToSize(ratio) {
  const map = {
    '1:1': '1024x1024',
    '4:3': '1024x768',
    '16:9': '1024x576',
  }
  return map[ratio] || '1024x1024'
}

function isRetryableError(error) {
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || error.code === 'ECONNRESET') return true
  const status = error.response?.status
  return status >= 500 || status === 429
}

function enrichError(error) {
  const status = error.response?.status
  const detail = error.response?.data

  if (detail) {
    // 后端返回了 HTML 页面（通常是 404/502/503 或反爬/登录页）
    if (typeof detail === 'string' && detail.trim().startsWith('<')) {
      const titleMatch = detail.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
      const title = titleMatch?.[1]?.trim() || ''
      const statusText = status ? `（HTTP ${status}）` : ''
      const hint = title ? `：${title}` : ''
      console.error(`API 返回 HTML 页面${statusText}${hint}`)
      return new Error(
        `API 返回了 HTML 页面${statusText}${hint}，请检查设置里的 API Base URL、API Key 和模型名是否正确。`
      )
    }

    // 标准 OpenAI 风格错误
    if (typeof detail === 'object' && detail.error?.message) {
      return new Error(detail.error.message)
    }

    // 纯文本错误
    if (typeof detail === 'string') {
      return new Error(detail.slice(0, 500))
    }
  }

  if (error.code === 'ECONNABORTED') return new Error('请求超时，请检查网络或稍后重试')
  if (error.code === 'ECONNREFUSED') return new Error('无法连接到 API 服务器，请检查 API Base URL')
  if (status) return new Error(`请求失败，HTTP 状态码 ${status}`)
  return error
}

module.exports = { callImageApi }
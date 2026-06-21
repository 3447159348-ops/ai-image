const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const { clipboard, nativeImage } = require('electron')

function parseRatio(ratio) {
  if (ratio === 'original') return null
  const [w, h] = ratio.split(':').map(Number)
  if (!w || !h) return null
  return { w, h }
}

async function processImage({ imageDataUrl, ratio, format }) {
  const base64 = imageDataUrl.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64, 'base64')

  let pipeline = sharp(buffer)

  const r = parseRatio(ratio)
  if (r) {
    pipeline = pipeline.resize({
      width: 1024,
      height: Math.round((1024 / r.w) * r.h),
      fit: 'cover',
      position: 'center',
    })
  }
  // When ratio is 'original', we don't resize — keep original dimensions

  if (format === 'jpg' || format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality: 95 })
  } else {
    pipeline = pipeline.png()
  }

  return await pipeline.toBuffer()
}

function getUniquePath(outputFolder, baseName, ext) {
  let outputPath = path.join(outputFolder, `${baseName}_clean.${ext}`)
  if (!fs.existsSync(outputPath)) return outputPath

  let counter = 1
  while (fs.existsSync(outputPath)) {
    outputPath = path.join(outputFolder, `${baseName}_clean_${counter}.${ext}`)
    counter++
  }
  return outputPath
}

async function saveImage({ imageDataUrl, ratio, format, outputFolder, originalName }) {
  const buffer = await processImage({ imageDataUrl, ratio, format })
  fs.mkdirSync(outputFolder, { recursive: true })
  const ext = format === 'jpg' ? 'jpg' : 'png'
  const baseName = originalName ? path.parse(originalName).name : 'image'
  const outputPath = getUniquePath(outputFolder, baseName, ext)
  fs.writeFileSync(outputPath, buffer)
  return outputPath
}

async function copyImageToClipboard({ imageDataUrl, ratio, format }) {
  const buffer = await processImage({ imageDataUrl, ratio, format })
  const image = nativeImage.createFromBuffer(buffer)
  clipboard.writeImage(image)
}

module.exports = {
  processImage,
  saveImage,
  copyImageToClipboard,
}
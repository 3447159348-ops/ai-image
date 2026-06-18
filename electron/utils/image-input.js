const fs = require('fs')
const path = require('path')

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.bmp']

function collectImageFiles(inputPaths) {
  const files = []
  for (const p of inputPaths) {
    if (!fs.existsSync(p)) continue
    const stat = fs.statSync(p)
    if (stat.isDirectory()) {
      const entries = fs.readdirSync(p)
      for (const entry of entries) {
        const fullPath = path.join(p, entry)
        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile() && IMAGE_EXTENSIONS.includes(path.extname(fullPath).toLowerCase())) {
          files.push(fullPath)
        }
      }
    } else if (stat.isFile() && IMAGE_EXTENSIONS.includes(path.extname(p).toLowerCase())) {
      files.push(p)
    }
  }
  return files
}

module.exports = { collectImageFiles }

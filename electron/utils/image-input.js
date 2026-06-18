const fs = require('fs')
const path = require('path')

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.bmp']

function collectImageFiles(inputPaths) {
  const files = []

  function scan(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        scan(fullPath)
      } else if (entry.isFile() && IMAGE_EXTENSIONS.includes(path.extname(fullPath).toLowerCase())) {
        files.push(fullPath)
      }
    }
  }

  for (const p of inputPaths) {
    if (!fs.existsSync(p)) continue
    const stat = fs.statSync(p)
    if (stat.isDirectory()) {
      scan(p)
    } else if (stat.isFile() && IMAGE_EXTENSIONS.includes(path.extname(p).toLowerCase())) {
      files.push(p)
    }
  }
  return files
}

module.exports = { collectImageFiles }

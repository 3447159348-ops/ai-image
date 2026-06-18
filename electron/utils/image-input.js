const fs = require('fs')
const path = require('path')

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.bmp']

function collectImageFiles(inputPaths) {
  const files = []

  function scan(dir) {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch (e) {
      return
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      try {
        if (entry.isDirectory()) {
          scan(fullPath)
        } else if (entry.isFile() && IMAGE_EXTENSIONS.includes(path.extname(fullPath).toLowerCase())) {
          files.push(fullPath)
        }
      } catch (e) {
        // skip entries we can't stat
      }
    }
  }

  for (const p of inputPaths) {
    try {
      if (!fs.existsSync(p)) continue
      const stat = fs.statSync(p)
      if (stat.isDirectory()) {
        scan(p)
      } else if (stat.isFile() && IMAGE_EXTENSIONS.includes(path.extname(p).toLowerCase())) {
        files.push(p)
      }
    } catch (e) {
      // skip bad paths
    }
  }
  return files
}

module.exports = { collectImageFiles }

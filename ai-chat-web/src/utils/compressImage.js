export const compressImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.9) => {
  return new Promise((resolve) => {
    if (!file.type || !file.type.startsWith('image/')) {
      resolve(file)
      return
    }

    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      let { width, height } = img
      if (width > height && width > maxWidth) {
        height = Math.round((height * maxWidth) / width)
        width = maxWidth
      } else if (height >= width && height > maxHeight) {
        width = Math.round((width * maxHeight) / height)
        height = maxHeight
      }

      canvas.width = width
      canvas.height = height
      ctx.drawImage(img, 0, 0, width, height)

      const targetType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(objectUrl)
          if (!blob) {
            resolve(file)
            return
          }
          const compressed = new File([blob], file.name, {
            type: targetType,
            lastModified: Date.now(),
          })
          resolve(compressed)
        },
        targetType,
        quality,
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}

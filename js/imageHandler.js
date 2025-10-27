let background
let currentPage = 0

function generateImage() {
  const maxFontSize = 140
  const loadingSpinner = document.getElementById('loading-spinner')
  loadingSpinner.style.display = 'block'

  loadFonts(maxFontSize).then(() => {
    const canvas = document.getElementById('canvas')
    const context = canvas.getContext('2d')

    background = new Image()
    background.src = 'https://i.imgur.com/UhC6Omm.png'
    background.crossOrigin = 'anonymous'

    background.onload = () => {
      canvas.width = background.width
      canvas.height = background.height

      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(background, 0, 0, canvas.width, canvas.height)

      renderEvents(context, canvas, events, background)

      loadingSpinner.style.display = 'none'
    }

    background.onerror = () => {
      console.error('Fehler beim Laden des Hintergrundbildes')
      loadingSpinner.style.display = 'none'
    }
  })
}

function renderEvents(context, canvas, events, background) {
  const rows = 3
  const cols = 4
  const maxEventsPerPage = rows * cols
  const leftRightPadding = 150
  const topPadding = 700
  const bottomPadding = 300
  const usableWidth = canvas.width - 2 * leftRightPadding
  const usableHeight = canvas.height - topPadding - bottomPadding
  const colWidth = usableWidth / cols
  const rowHeight = usableHeight / rows

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.drawImage(background, 0, 0, canvas.width, canvas.height)

  context.fillStyle = 'white'

  function formatDate(dateString) {
    const date = new Date(dateString)
    const day = String(date.getUTCDate()).padStart(2, '0')
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const year = date.getUTCFullYear()
    return `${day}.${month}.${year}`
  }

  function wrapText(text, x, startY, maxWidth, lineHeight, font) {
    if (!text) return 0
    context.font = font
    const words = text.split(' ')
    let line = ''
    let y = startY

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' '
      const testWidth = context.measureText(testLine).width
      if (testWidth > maxWidth && i > 0) {
        context.fillText(line, x, y)
        line = words[i] + ' '
        y += lineHeight
      } else {
        line = testLine
      }
    }
    context.fillText(line, x, y)
    return y + lineHeight - startY
  }

  const startIndex = currentPage * maxEventsPerPage
  const pageEvents = events.slice(startIndex, startIndex + maxEventsPerPage)

  for (let i = 0; i < pageEvents.length; i++) {
    const event = pageEvents[i]
    const eventStartDate = new Date(event.start)
    const eventStartDateInUTC1 = new Date(eventStartDate.getTime() + 60 * 60 * 1000)

    if (eventStartDateInUTC1.getUTCDate() !== eventStartDate.getUTCDate()) {
      continue
    }

    const row = Math.floor(i / cols)
    const col = i % cols

    const x = leftRightPadding + col * colWidth
    const y = topPadding + row * rowHeight
    const maxWidth = colWidth - 20
    const lineHeight = 40

    const startDate = formatDate(event.start)
    const timeRange = `${new Date(event.start).toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Berlin',
    })} - ${new Date(event.end).toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Berlin',
    })}`

    context.textAlign = 'left'

    context.font = 'bold 30px Chainprinter'
    context.fillText(startDate, x, y)

    context.font = 'bold 25px Chainprinter'
    let nextY = y + 45
    nextY += wrapText(event.title, x, nextY, maxWidth, lineHeight, 'bold 25px Chainprinter')
    nextY += wrapText(event.location, x, nextY, maxWidth, lineHeight, 'bold 25px Chainprinter')
    wrapText(timeRange, x, nextY, maxWidth, lineHeight, 'bold 25px Chainprinter')
  }

  const totalPages = Math.ceil(events.length / maxEventsPerPage)
  const pageText = `Page ${currentPage + 1} / ${totalPages}`
  context.font = 'bold 30px Chainprinter'
  context.fillStyle = 'white'
  context.textAlign = 'center'
  context.fillText(pageText, canvas.width / 2, canvas.height - 190)
}

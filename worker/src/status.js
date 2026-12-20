export const TIME_ZONE = 'Asia/Tashkent'

export const WHOAMI_LINES = [
  'Shahboz Munirov — product-focused software engineer.',
  'Day job: Software engineer at EPAM Systems.',
  'Side build: Gnezdo Travel (real-estate / PMS platform).',
  'Building product and engineering end to end.'
]

export const STATUS_WINDOWS = [
  {
    start: 6,
    end: 9,
    header: 'wake-up window · 06:00–09:00',
    body: 'espresso, triage, sketch the day',
    mood: '~ "plan less, ship more"'
  },
  {
    start: 9,
    end: 11,
    header: 'morning stack · 09:00–11:00',
    body: 'PR review, docs, align the team',
    mood: '~ "make small things work first"'
  },
  {
    start: 11,
    end: 13,
    header: 'deep work · 11:00–13:00',
    body: 'heads down on Gnezdo features',
    mood: '~ "tab closed, focus on"'
  },
  {
    start: 13,
    end: 14,
    header: 'lunch + thinking · 13:00–14:00',
    body: 'long walk, no meetings, no messages',
    mood: '~ "the answer walks with you"'
  },
  {
    start: 14,
    end: 18,
    header: 'shipping zone · 14:00–18:00',
    body: 'builds, deploys, dashboards green',
    mood: '~ "ship it and iterate"'
  },
  {
    start: 18,
    end: 21,
    header: 'evening review · 18:00–21:00',
    body: 'wrap up, write notes, plan tomorrow',
    mood: '~ "tomorrow is already on the runway"'
  },
  {
    start: 21,
    end: 24,
    header: 'side project · 21:00–00:00',
    body: 'Gnezdo Travel experiments, sketches',
    mood: '~ "the fun work happens after the fun work"'
  },
  {
    start: 0,
    end: 6,
    header: 'quiet hours · 00:00–06:00',
    body: 'reading, light tinkering, sleeping',
    mood: '~ "tomorrow is a different problem"'
  }
]

export function statusForHour(hour) {
  for (const window of STATUS_WINDOWS) {
    if (window.end <= window.start) {
      if (hour >= window.start || hour < window.end) return window
    } else if (hour >= window.start && hour < window.end) {
      return window
    }
  }
  return STATUS_WINDOWS[STATUS_WINDOWS.length - 1]
}

// Asia/Tashkent is a fixed UTC+5 with no daylight saving time, so the local
// time is plain arithmetic. This avoids building an Intl.DateTimeFormat with a
// time zone, which costs more CPU than the rest of the GIF render.
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad2 = (n) => String(n).padStart(2, '0')

function tashkentParts(date) {
  const local = new Date(date.getTime() + TASHKENT_OFFSET_MS)
  return {
    weekday: WEEKDAYS[local.getUTCDay()],
    year: String(local.getUTCFullYear()),
    month: pad2(local.getUTCMonth() + 1),
    day: pad2(local.getUTCDate()),
    hour: pad2(local.getUTCHours()),
    minute: pad2(local.getUTCMinutes())
  }
}

export function statusLinesFor(date) {
  const parts = tashkentParts(date)
  const w = statusForHour(Number(parts.hour))
  return [
    `${parts.weekday} ${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} · ${TIME_ZONE}`,
    `▌ ${w.header}`,
    `↳ ${w.body}`,
    w.mood
  ]
}

export function statusHourFor(date = new Date()) {
  return Number(tashkentParts(date).hour)
}

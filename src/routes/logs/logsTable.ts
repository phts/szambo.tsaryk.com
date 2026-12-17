import {distanceToLevel} from '../../helpers'
import {Log, Severity, Source} from '../../models'

export interface LogViewModel {
  raw: Log
  message: string
  className: string
  severity: Severity
  source: string
  when: string
}

const LOG_SOURCE_TO_ELEMENT = {
  [Source.Device]: '<span title="Device">🛸</span>',
  [Source.Web]: '<span title="Web">☁️</span>',
}

function assignTitlesToSamples(message: string, config: {distanceForEmpty: number; distanceForFull: number}): string {
  const match = message.match(/(Samples: )(.*)\n(.*)/)
  if (!match) {
    return message
  }
  const [, prefix, numbersStr, rest] = match
  if (!numbersStr) {
    return message
  }
  const distances = numbersStr.split(',').map((x) => parseFloat(x))
  const distancesWithTitles = distances.map((x) => `<span title="${distanceToLevel(x, config)}%">${x}</span>`).join(',')
  return `${prefix}${distancesWithTitles}\n${rest}`
}

export function toViewModel(
  logs: Log[],
  {
    markAsPast,
    distanceForEmpty,
    distanceForFull,
  }: {markAsPast: number | false; distanceForEmpty: number; distanceForFull: number}
): LogViewModel[] {
  const nowMs = new Date().getTime()
  const markAsPastMs = markAsPast ? markAsPast * 60 * 60 * 1000 : 0
  return logs.reduce((acc, x) => {
    const isPast = markAsPast ? nowMs - x.when.getTime() > markAsPastMs : false
    acc.push({
      raw: x,
      className: [x.severity, ...(isPast ? ['past'] : [])].join(' '),
      message: assignTitlesToSamples(x.message, {distanceForEmpty, distanceForFull}).replaceAll('\n', '<br>'),
      severity: x.severity,
      source: LOG_SOURCE_TO_ELEMENT[x.source] || '',
      when: x.when.toLocaleString('ru'),
    })
    return acc
  }, [] as LogViewModel[])
}

export function logsTable({logs}: {logs: LogViewModel[]}) {
  return `<table class="logs" border=1>
  <tr><th>When</th><th>Severity</th><th>Source</th><th>Message</th></tr>
  ${logs
    .map(({className, message, severity, source, when}) => {
      return `<tr class="${className}"><td>${when}</td><td>${severity}</td><td>${source}</td><td>${message}</td></tr>`
    })
    .join('')}
</table>`
}

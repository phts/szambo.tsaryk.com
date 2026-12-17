import {RemoteControl} from './models'

export function generateRcId(item: Pick<RemoteControl, 'when'>) {
  const {when} = item
  return [
    when.getFullYear(),
    (when.getMonth() + 1).toString().padStart(2, '0'),
    when.getDay().toString().padStart(2, '0'),
    when.getHours().toString().padStart(2, '0'),
    when.getMinutes().toString().padStart(2, '0'),
    when.getSeconds().toString().padStart(2, '0'),
  ].join('')
}

export function actionWithPayloadToString(action: string, payload?: string | null) {
  return `"${action}"${payload ? ` with payload "${payload}"` : ''}`
}

export function percentageToCubeMeters(capacity: number, value: number) {
  return (value * capacity) / 100
}

export function calcRange(samples: number[], trimSamples: number) {
  const trimmed = samples.slice(trimSamples, -trimSamples)
  return trimmed[trimmed.length - 1] - trimmed[0]
}

export function distanceToLevel(distance: number, config: {distanceForEmpty: number; distanceForFull: number}) {
  if (distance >= config.distanceForEmpty) {
    return 0
  }
  if (distance <= config.distanceForFull) {
    return 100
  }
  const level = config.distanceForEmpty - distance
  const height = config.distanceForEmpty - config.distanceForFull
  return Math.round((level / height) * 100)
}

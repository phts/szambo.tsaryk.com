import {Route} from '..'
import {toViewModel as toLevelViewModel} from '../levels/levelsTable'
import {toViewModel as toLogViewModel} from '../logs/logsTable'
import {Severity} from '../../models'
import {login} from './login'
import {home, Data} from './home'

export const getRoot: Route =
  ({config, services}) =>
  async (req, res) => {
    if (!req.query.auth) {
      res.send(login())
      return
    }
    const isAdmin = req.query.auth_wr === config.auth.wr
    const page: Data = {
      levels: [],
      logs: [],
      chart: {data: []},
      remoteControlHref: `/remote-control?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}`,
      scheduledActionsHref: `/scheduled-actions?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}`,
      levelsHref: `/levels?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}`,
      logsHref: `/logs?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}`,
      freq1Href: `/?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}`,
      freq2Href: `/?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}&freq=2`,
      freq3Href: `/?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}&freq=3`,
      freq4Href: `/?auth=${req.query.auth}&auth_wr=${req.query.auth_wr}&freq=4`,
      isAdmin,
      authWr: req.query.auth_wr?.toString(),
      warningHighErrorRate: config.levels.warningHighErrorRate,
      warningHighRange: config.levels.warningHighRange,
      adminModeLinkStyle: isAdmin ? 'display:none' : '',
      deviceHealth: services.deviceHealth.getHealth(),
      warningLevel: config.levels.warningAt,
      removalDay: config.levels.removalDay,
    }
    const freq = parseInt(req.query.freq as string) || 1
    if (freq < 0 || freq > 4) {
      res.sendStatus(400)
      return
    }
    page.levels = toLevelViewModel(
      await services.levels.toThrottledArray({
        freq,
        limit: config.home.levelsAmount,
      }),
      {
        capacity: config.levels.capacity,
        trimSamples: config.levels.trimSamples,
        warningLevel: config.levels.warningAt,
      }
    )
    page.logs = toLogViewModel(
      await services.logs.toArray({
        limit: config.home.logsAmount,
        sort: {when: -1},
        filter: {severity: {$ne: Severity.Debug}},
      }),
      {
        markAsPast: config.home.logsMarkAsPast,
        distanceForEmpty: config.levels.distanceForEmpty,
        distanceForFull: config.levels.distanceForFull,
      }
    )
    page.levels.forEach((v) => {
      page.chart.data.unshift({
        x: v.raw.when.toISOString(),
        y: v.raw.value,
        label_m3: `${v.m3} m³`,
        errorRate: typeof v.errorRate === 'number' ? `⚠${v.errorRate} %` : '',
      })
    })
    res.send(home(page))
  }

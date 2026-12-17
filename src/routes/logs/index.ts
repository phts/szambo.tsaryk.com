import {Route} from '..'
import {Severity} from '../../models'
import {logsPage} from './logsPage'
import {toViewModel} from './logsTable'

export const getLogs: Route =
  ({
    services,
    config: {
      levels: {distanceForEmpty, distanceForFull},
    },
  }) =>
  async (req, res) => {
    const logs = toViewModel(
      await services.logs.toArray({
        limit: 1000,
        sort: {when: -1},
      }),
      {markAsPast: false, distanceForEmpty, distanceForFull}
    )
    res.send(logsPage({logs}))
  }

export const postLog: Route =
  ({services}) =>
  async (req, res) => {
    const {message, severity} = req.query
    if (
      typeof message !== 'string' ||
      typeof severity !== 'string' ||
      !Object.values(Severity).includes(severity as Severity)
    ) {
      res.sendStatus(400)
      return
    }
    await services.logs.insertOneFromDevice({message, severity: severity as Severity})
    res.send({ok: true})
  }

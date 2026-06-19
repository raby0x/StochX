import { useEffect } from 'react'
import { stochxSocket } from '@/api/websocket'
import type { WsChannel, WsMessage } from '@/types'

/**
 * Subscribes to a live channel for the lifetime of the component.
 *
 * Example:
 *   useChannel('ticker', 'BTC-USD', (msg) => setPrice(msg.data))
 */
export function useChannel<T = unknown>(
  channel: WsChannel,
  symbol: string | undefined,
  onMessage: (msg: WsMessage<T>) => void
) {
  useEffect(() => {
    stochxSocket.connect()
    stochxSocket.subscribe(channel, symbol)

    const unsubscribe = stochxSocket.onMessage((msg) => {
      if (msg.channel === channel && (!symbol || msg.symbol === symbol)) {
        onMessage(msg as WsMessage<T>)
      }
    })

    return () => {
      unsubscribe()
      stochxSocket.unsubscribe(channel, symbol)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, symbol])
}

import { config } from '@/config'
import { useAuthStore } from '@/store/auth'
import type { WsChannel, WsMessage } from '@/types'

type Listener = (msg: WsMessage) => void

const RECONNECT_DELAY_MS = 2000

/**
 * Singleton manager for the StochX live data socket.
 *
 * Adjust the subscribe/unsubscribe message shapes below to match
 * whatever the StochX server expects (e.g. {action, channel, symbol}).
 */
class StochXSocket {
  private socket: WebSocket | null = null
  private listeners = new Set<Listener>()
  private subscriptions = new Set<string>() // "channel:symbol"
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private shouldReconnect = true

  connect() {
    if (this.socket && this.socket.readyState <= WebSocket.OPEN) return

    const token = useAuthStore.getState().tokens?.accessToken
    const url = token ? `${config.wsBaseUrl}?token=${token}` : config.wsBaseUrl

    this.socket = new WebSocket(url)

    this.socket.onopen = () => {
      // Re-subscribe to anything that was active before a reconnect.
      this.subscriptions.forEach((key) => {
        const [channel, symbol] = key.split(':')
        this.send({ action: 'subscribe', channel, symbol })
      })
    }

    this.socket.onmessage = (event) => {
      try {
        const msg: WsMessage = JSON.parse(event.data)
        this.listeners.forEach((fn) => fn(msg))
      } catch {
        // Ignore malformed messages
      }
    }

    this.socket.onclose = () => {
      this.socket = null
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(), RECONNECT_DELAY_MS)
      }
    }

    this.socket.onerror = () => {
      this.socket?.close()
    }
  }

  disconnect() {
    this.shouldReconnect = false
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    this.socket?.close()
    this.socket = null
  }

  private send(payload: unknown) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(payload))
    }
  }

  subscribe(channel: WsChannel, symbol?: string) {
    const key = `${channel}:${symbol ?? ''}`
    this.subscriptions.add(key)
    this.send({ action: 'subscribe', channel, symbol })
  }

  unsubscribe(channel: WsChannel, symbol?: string) {
    const key = `${channel}:${symbol ?? ''}`
    this.subscriptions.delete(key)
    this.send({ action: 'unsubscribe', channel, symbol })
  }

  onMessage(fn: Listener) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
}

export const stochxSocket = new StochXSocket()

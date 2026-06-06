/**
 * CAD 事件总线
 * 用于 CAD 引擎回调 → UI 命令行的单向消息传递
 */

type MessageType = 'output' | 'prompt' | 'command' | 'error' | 'commands-changed';

interface CADMessage {
  type: MessageType;
  text: string;
}

type Listener = (msg: CADMessage) => void;

class CADEventBus {
  private listeners: Listener[] = [];

  on(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  emit(type: MessageType, text: string): void {
    const msg: CADMessage = { type, text };
    for (const l of this.listeners) l(msg);
  }
}

export const cadEventBus = new CADEventBus();
export type { CADMessage, MessageType };

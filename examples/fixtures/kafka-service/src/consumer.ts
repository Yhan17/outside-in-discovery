export interface Message {
  key: string;
  value: string;
}

export function consume(message: Message): string {
  return `${message.key}:${message.value}`;
}

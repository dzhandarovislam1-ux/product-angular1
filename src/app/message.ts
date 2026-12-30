export enum MessageType {
  Success = 'success',
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
}

export interface Message {
  readonly id: number;
  readonly text: string;
  readonly type: MessageType;
}

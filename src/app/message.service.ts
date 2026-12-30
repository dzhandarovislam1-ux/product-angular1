import { Injectable, OnDestroy, signal } from '@angular/core';
import { Message, MessageType } from './message';

@Injectable({ providedIn: 'root' })
export class MessageService implements OnDestroy {
  private readonly messageList = signal<readonly Message[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;
  public readonly messages = this.messageList.asReadonly();

  public addMessage(text: string, type: MessageType): void {
    const id = ++this.nextId;
    this.messageList.update((messages) => [{ id, text, type }, ...messages]);
    this.timers.set(id, setTimeout(() => this.closeMessage(id), 5000));
  }

  public closeMessage(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.messageList.update((messages) => messages.filter((message) => message.id !== id));
  }

  public ngOnDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }
}

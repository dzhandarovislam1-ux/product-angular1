import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { MessageService } from './message.service';
import { MessageType } from './message';
import { LocalStorageService } from './local-storage.service';
import { App } from './app';

describe('MessageService', () => {
  it('places new messages first and closes each after its own five seconds', () => {
    vi.useFakeTimers();
    const service = new MessageService();
    try {
      service.addMessage('First', MessageType.Info);
      vi.advanceTimersByTime(1000);
      service.addMessage('Second', MessageType.Success);
      expect(service.messages().map((message) => message.text)).toEqual(['Second', 'First']);
      expect(new Set(service.messages().map((message) => message.id)).size).toBe(2);
      vi.advanceTimersByTime(4000);
      expect(service.messages().map((message) => message.text)).toEqual(['Second']);
      vi.advanceTimersByTime(1000);
      expect(service.messages()).toEqual([]);
    } finally {
      service.ngOnDestroy();
      vi.useRealTimers();
    }
  });

  it('renders the template from a button click and closes it with the cross', () => {
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.isLoading.set(false);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.travel-button')!.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.message')).toHaveLength(1);
    expect(element.querySelector('.message-info')).not.toBeNull();
    element.querySelector<HTMLButtonElement>('.message button')!.click();
    fixture.detectChanges();
    expect(element.querySelector('.message')).toBeNull();
    fixture.destroy();
  });
});

describe('LocalStorageService', () => {
  const storage = new LocalStorageService();
  beforeEach(() => localStorage.clear());

  it('round-trips JSON values and supports removal and clearing', () => {
    storage.setItem('object', { name: 'Анна', trips: [1, 2] });
    storage.setItem('boolean', false);
    storage.setItem('string', 'Привет');
    storage.setItem('number', 3);
    expect(storage.getItem('object')).toEqual({ name: 'Анна', trips: [1, 2] });
    expect(storage.getItem('boolean')).toBe(false);
    expect(storage.getItem('string')).toBe('Привет');
    expect(storage.getItem('number')).toBe(3);
    storage.removeItem('object');
    expect(storage.getItem('object')).toBeNull();
    expect(storage.getItem('number')).toBe(3);
    storage.clear();
    expect(localStorage.length).toBe(0);
  });

  it('reads the previous assignment’s plain date strings', () => {
    localStorage.setItem('lastVisitDate', '2026-12-30T05:00:00.000Z');
    expect(storage.getItem<string>('lastVisitDate')).toBe('2026-12-30T05:00:00.000Z');
  });
});

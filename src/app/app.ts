import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MessageType } from './message';
import { MessageService } from './message.service';
import { LocalStorageService } from './local-storage.service';
import { FormsModule } from '@angular/forms';
import { Collection } from '../collection';
import { Color } from '../enums/color';
import './training';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgTemplateOutlet],
  styleUrls: ['./app.css', './travel.css'],
  templateUrl: './app.html',
})
export class App implements OnDestroy {
  public readonly messageService = inject(MessageService);
  public readonly MessageType = MessageType;
  private readonly storage = inject(LocalStorageService);
  public readonly destinations = [
    { title: 'Озеро возле гор', subtitle: 'романтическое приключение', price: 480, rating: '4.9', image: 'photo-1501785888041-af3ef285b470' },
    { title: 'Ночь в горах', subtitle: 'в компании друзей', price: 500, rating: '4.5', image: 'photo-1519681393784-d120267933ba' },
    { title: 'Йога в горах', subtitle: 'для тех, кто заботится о себе', price: 230, rating: '5.0', image: 'photo-1500530855697-b586d89ba3ee' },
  ];
  public readonly articles = [
    { title: 'Красивая Италия, какая она в реальности?', image: 'photo-1516483638261-f4dbaf036963', description: 'Итальянские улочки, яркие дома у моря и места, в которые хочется вернуться.', date: '01/04/2023' },
    { title: 'Долой сомнения! Весь мир открыт для вас!', image: 'photo-1436491865332-7a61a109cc05', description: 'Как решиться на первое путешествие и открыть для себя новые страны.', date: '01/04/2023' },
    { title: 'Как подготовиться к путешествию в одиночку?', image: 'photo-1488646953014-85cb44e25828', description: 'Что взять с собой и как спланировать маршрут для самостоятельного путешествия.', date: '01/04/2023' },
    { title: 'Индия … летим?', image: 'photo-1564507592333-c60657eea523', description: 'Приглашаем открыть удивительную Индию и увидеть Тадж-Махал.', date: '01/04/2023' },
  ];
  public readonly companyName = 'Горный путь';
  public readonly tourTypes = new Collection(['Пешие туры', 'Восхождения', 'Экскурсии']);
  public readonly tourDurations = new Collection([1, 3, 5, 7]);
  public readonly tourLocations = ['Алтай', 'Кавказ', 'Хибины'];
  public readonly participantOptions = [4, 5, 6, 7, 8];
  public readonly programBenefits = [
    {
      icon: '↗',
      title: 'Опытный гид',
      description: 'Для сопровождения каждой группы мы приглашаем профессиональных гидов.',
    },
    {
      icon: '◇',
      title: 'Безопасный поход',
      description: 'Продумываем маршрут и заботимся о безопасности на каждом этапе.',
    },
    {
      icon: '✦',
      title: 'Личные цели',
      description: 'Подберём программу под ваш опыт и поможем достичь новых высот.',
    },
  ];
  public readonly galleryImages = [
    {
      src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=85',
      alt: 'Горное озеро среди скал',
    },
    {
      src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=85',
      alt: 'Заснеженные горные вершины',
    },
    {
      src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=85',
      alt: 'Путешественник на горной тропе',
    },
    {
      src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=85',
      alt: 'Горный пейзаж на закате',
    },
  ];
  public readonly currentDate = signal(new Date());
  public readonly formattedCurrentDate = computed(() =>
    this.currentDate().toLocaleString('ru-RU', {
      dateStyle: 'short',
      timeStyle: 'medium',
    }),
  );
  public readonly counter = signal(0);
  public readonly isShowingDate = signal(true);
  public readonly liveInputValue = signal('');
  public readonly isLoading = signal(true);
  public readonly canSearch = computed(() => {
    const { location, date, participants } = this.tourSearch();
    return Boolean(location && date && participants);
  });

  private readonly tourSearch = signal({ location: '', date: '', participants: '' });
  private readonly dateTimer: ReturnType<typeof setInterval>;
  private readonly loadingTimer: ReturnType<typeof setTimeout>;

  public constructor() {
    this.saveLastVisitDate();
    this.saveVisitCount();
    this.dateTimer = setInterval(() => this.currentDate.set(new Date()), 1000);
    this.loadingTimer = setTimeout(() => this.isLoading.set(false), 2000);
  }

  public ngOnDestroy(): void {
    clearInterval(this.dateTimer);
    clearTimeout(this.loadingTimer);
  }

  public get selectedLocation(): string {
    return this.tourSearch().location;
  }

  public set selectedLocation(location: string) {
    this.tourSearch.update((search) => ({ ...search, location }));
  }

  public get selectedDate(): string {
    return this.tourSearch().date;
  }

  public set selectedDate(date: string) {
    this.tourSearch.update((search) => ({ ...search, date }));
  }

  public get selectedParticipants(): string {
    return this.tourSearch().participants;
  }

  public set selectedParticipants(participants: string) {
    this.tourSearch.update((search) => ({ ...search, participants }));
  }

  public decrementCounter(): void {
    this.counter.update((value) => Math.max(0, value - 1));
  }

  public incrementCounter(): void {
    this.counter.update((value) => value + 1);
  }

  public toggleHeaderTask(): void {
    this.isShowingDate.update((isShowingDate) => !isShowingDate);
  }

  public updateLiveInput(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.liveInputValue.set(event.target.value);
    }
  }

  public isPrimaryColor(color: Color): boolean {
    return [Color.Red, Color.Green, Color.Blue].includes(color);
  }

  private saveLastVisitDate(): void {
    this.storage.setItem<string>('lastVisitDate', new Date().toISOString());
  }

  private saveVisitCount(): void {
    const storedCount = Number(this.storage.getItem<number>('visitCount'));
    const visitCount = Number.isSafeInteger(storedCount) && storedCount >= 0 ? storedCount : 0;

    this.storage.setItem<number>('visitCount', visitCount + 1);
  }
}

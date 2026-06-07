import { Component, computed, input, signal } from "@angular/core";
import { Context } from "../../app.component";
import { BrnButton } from "@spartan-ng/brain/button";
import { HlmButtonDirective } from "../ui/hlm-button.directive";
import { HlmBadgeDirective } from "../ui/hlm-badge.directive";

interface CalendarDay {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  meetings: BusinessMeeting[];
}

interface BusinessMeeting {
  id: number;
  title: string;
  time: string;
  type: "meeting" | "deadline" | "call";
  client: string;
}

@Component({
  selector: 'widget-content',
  standalone: true,
  templateUrl: './widget-content.component.html',
  styleUrls: ['./widget-content.component.scss'],
  imports: [
    BrnButton,
    HlmButtonDirective,
    HlmBadgeDirective,
  ]
})
export class WidgetContentComponent {
  public context = input.required<Context>();

  private readonly today = new Date();

  public readonly selectedDate = signal(new Date());
  public readonly visibleMonth = signal(new Date(this.today.getFullYear(), this.today.getMonth(), 1));

  public readonly weekDays = ["Pon", "Wt", "Sr", "Czw", "Pt", "Sob", "Nd"];

  public readonly meetings: BusinessMeeting[] = [
    { id: 1, title: "Status projektu", time: "09:00", type: "meeting", client: "Zespol wdrozen" },
    { id: 2, title: "Rozmowa z klientem", time: "11:30", type: "call", client: "ACME Sp. z o.o." },
    { id: 3, title: "Termin oferty", time: "14:00", type: "deadline", client: "Nowy kontrakt" },
    { id: 4, title: "Przeglad pipeline", time: "16:00", type: "meeting", client: "Sprzedaz" },
  ];

  public readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(this.visibleMonth())
  );

  public readonly calendarDays = computed<CalendarDay[]>(() => {
    const month = this.visibleMonth();
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const firstDay = new Date(year, monthIndex, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const startDate = new Date(year, monthIndex, 1 - startOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);

      return {
        date,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === monthIndex,
        isToday: this.isSameDay(date, this.today),
        isSelected: this.isSameDay(date, this.selectedDate()),
        meetings: this.getMeetingsForDate(date),
      };
    });
  });

  public readonly selectedDayMeetings = computed(() => this.getMeetingsForDate(this.selectedDate()));

  public readonly selectedDayLabel = computed(() =>
    new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long" }).format(this.selectedDate())
  );

  public previousMonth(): void {
    const month = this.visibleMonth();
    this.visibleMonth.set(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  }

  public nextMonth(): void {
    const month = this.visibleMonth();
    this.visibleMonth.set(new Date(month.getFullYear(), month.getMonth() + 1, 1));
  }

  public selectDate(date: Date): void {
    this.selectedDate.set(new Date(date));
  }

  public meetingTypeLabel(type: BusinessMeeting["type"]): string {
    const labels = {
      meeting: "Spotkanie",
      deadline: "Termin",
      call: "Telefon",
    };

    return labels[type];
  }

  public meetingTypeClass(type: BusinessMeeting["type"]): string {
    const classes = {
      meeting: "bg-blue-50 text-blue-700 border-blue-100",
      deadline: "bg-rose-50 text-rose-700 border-rose-100",
      call: "bg-emerald-50 text-emerald-700 border-emerald-100",
    };

    return classes[type];
  }

  private getMeetingsForDate(date: Date): BusinessMeeting[] {
    const dateSeed = date.getDate() + date.getMonth();

    if (this.isSameDay(date, this.today)) {
      return this.meetings;
    }

    if (dateSeed % 11 === 0) {
      return [this.meetings[2]];
    }

    if (dateSeed % 7 === 0) {
      return [this.meetings[0], this.meetings[1]];
    }

    if (dateSeed % 5 === 0) {
      return [this.meetings[3]];
    }

    return [];
  }

  private isSameDay(firstDate: Date, secondDate: Date): boolean {
    return firstDate.getFullYear() === secondDate.getFullYear()
      && firstDate.getMonth() === secondDate.getMonth()
      && firstDate.getDate() === secondDate.getDate();
  }
}

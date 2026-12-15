import { createFileRoute } from '@tanstack/react-router'
import HeaderGradient from '../header/HeaderGradient'
import { useState } from "react";

export const Route = createFileRoute('/components/booking/bookPlace')({
  component: RouteComponent,
})

interface CalendarProps {
  onDateSelect: (date: Date) => void;
}
const weekdays = [
  "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"
];
const months = [
  "Januar", "Februar", "März", "April",
  "Mai", "Juni", "Juli", "August",
  "September", "Oktober", "November", "Dezember"
];

export default function Calendar({ onDateSelect }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Ersten und letzten Tag des Monats bestimmen
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Montag als ersten Wochentag verwenden
  const startDay = (firstDay.getDay() + 6) % 7;

  // Alle Kalendertage erstellen
  const days: Date[] = [];

  // Tage des vorherigen Monats
  for (let i = startDay - 1; i >= 0; i--) {
    days.push(new Date(year, month, -i));
  }

  // Tage des aktuellen Monats
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i));
  }

  // Tage des nächsten Monats
  let nextDay = 1;

  while (days.length < 42) {
    days.push(new Date(year, month + 1, nextDay++));
  }

  // Monat wechseln
  const changeMonth = (amount: number) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  // Datum auswählen
  const selectDate = (date: Date) => {
    setSelectedDate(date);
    onDateSelect(date);
  };

  return (
    <div className="w-full rounded-md bg-torquise-400 p-4 text-white">

      {/* Monatsnavigation 
      <div className="mb-4 flex items-center justify-between">

        <button
          onClick={() => changeMonth(-1)}
          className="text-xl hover:text-white"
        >
          ‹
        </button>

        <h3 className="font-bold">
          {months[month]}
        </h3>

        <button
          onClick={() => changeMonth(1)}
          className="text-xl hover:text-white"
        >
          ›
        </button>

      </div>
      }*/

      {/* Kalender */}
      <div className="grid grid-cols-7 gap-1">

        {/* Wochentage */}
        {weekdays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs"
          >
            {day}
          </div>
        ))}

        {/* Tagesfelder */}
        {days.map((day, index) => {
          const isCurrentMonth =
            day.getMonth() === month;

          const isSelected =
            selectedDate?.toDateString() ===
            day.toDateString();

          return (
            <button
              key={index}
              onClick={() => selectDate(day)}
              className={`
                flex h-9 items-center justify-center
                rounded-md text-xs transition-colors
                ${!isCurrentMonth ? "opacity-40" : ""}
                ${isSelected
                  ? "bg-coral-400 text-white"
                  : "hover:bg-coral-200"}
              `}
            >
              {day.getDate()}
            </button>
          );
        })}

      </div>
    </div>
  );
}

function RouteComponent() {
  const [date, setDate] = useState<Date | null>(new Date());
  //const [time, setTime] = useState("12:30");

  return (
  <div>
    <HeaderGradient title='Anwesenheit eintragen'/>
    <div>
      <h2>Kalender</h2>
      <Calendar onDateSelect={(selectedDate) => {setDate(selectedDate);}}/>
    </div>
    <div>
      <h2>Uhrzeit</h2>
      
    </div>

    {data && (<p>Ausgewähltes Datum:{date.toLocaleDateString("de-DE")}</p>)}
  </div>
  );
}
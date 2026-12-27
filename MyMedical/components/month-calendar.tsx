import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Text } from '@/components/ui/text';
import { toDateKey } from '@/src/lib/symptoms';
import { useThemeColors } from '@/src/lib/theme';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

type MonthCalendarProps = {
  /** Any date within the month to show */
  month: Date;
  /** YYYY-MM-DD of the selected day */
  selectedDate: string;
  /** YYYY-MM-DD keys of days that should show a dot */
  markedDates: Set<string>;
  onSelectDate: (dateKey: string) => void;
  onChangeMonth: (month: Date) => void;
};

export function MonthCalendar({
  month,
  selectedDate,
  markedDates,
  onSelectDate,
  onChangeMonth,
}: MonthCalendarProps) {
  const colors = useThemeColors();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const todayKey = toDateKey(new Date());

  // Pad the start with blanks so day 1 lands on the right weekday, and the end to finish the last row
  const weeks = useMemo(() => {
    const firstWeekday = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells: (Date | null)[] = [
      ...Array(firstWeekday).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, monthIndex, i + 1)),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    const rows: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [year, monthIndex]);

  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <View className="rounded-xl bg-card p-3">
      <View className="mb-2 flex-row items-center justify-between">
        <Pressable
          onPress={() => onChangeMonth(new Date(year, monthIndex - 1, 1))}
          hitSlop={8}
          className="p-2"
          accessibilityLabel="Previous month"
        >
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
        </Pressable>
        <Text className="text-lg font-semibold text-foreground">{monthLabel}</Text>
        <Pressable
          onPress={() => onChangeMonth(new Date(year, monthIndex + 1, 1))}
          hitSlop={8}
          className="p-2"
          accessibilityLabel="Next month"
        >
          <Ionicons name="chevron-forward" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      <View className="flex-row">
        {WEEKDAYS.map((day, i) => (
          <Text key={i} className="flex-1 text-center text-xs font-medium text-muted-foreground">
            {day}
          </Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} className="flex-row">
          {week.map((date, di) => {
            if (!date) return <View key={di} className="flex-1 aspect-square" />;

            const key = toDateKey(date);
            const isSelected = key === selectedDate;
            const isToday = key === todayKey;
            const hasSymptoms = markedDates.has(key);

            return (
              <Pressable
                key={di}
                onPress={() => onSelectDate(key)}
                className="flex-1 aspect-square items-center justify-center"
                accessibilityLabel={`${date.toDateString()}${hasSymptoms ? ', has symptoms' : ''}`}
                accessibilityState={{ selected: isSelected }}
              >
                <View
                  className={`h-9 w-9 items-center justify-center rounded-full ${
                    isSelected ? 'bg-primary' : isToday ? 'border border-primary' : ''
                  }`}
                >
                  <Text
                    className={`${isSelected ? 'text-primary-foreground font-semibold' : 'text-foreground'}`}
                  >
                    {date.getDate()}
                  </Text>
                </View>
                <View
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full ${hasSymptoms ? 'bg-primary' : 'bg-transparent'}`}
                />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

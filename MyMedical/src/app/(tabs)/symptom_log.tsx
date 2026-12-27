import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { router, Tabs } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Text } from '@/components/ui/text';
import { MonthCalendar } from '@/components/month-calendar';
import { fromDateKey, toDateKey, useSymptoms, type Severity, type SymptomEntry } from '@/src/lib/symptoms';
import { useThemeColors } from '@/src/lib/theme';

const SEVERITY_STYLES: Record<Severity, string> = {
  Mild: 'bg-green-500/20 text-green-400',
  Moderate: 'bg-amber-500/20 text-amber-400',
  Severe: 'bg-red-500/20 text-red-400',
};

export default function SymptomsScreen() {
  const { entries, deleteEntry } = useSymptoms();
  const colors = useThemeColors();
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  const markedDates = useMemo(() => new Set(entries.map((e) => e.date)), [entries]);

  const dayEntries = useMemo(
    () =>
      entries
        .filter((e) => e.date === selectedDate)
        .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt)),
    [entries, selectedDate]
  );

  const selectedLabel = fromDateKey(selectedDate).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const confirmDelete = (entry: SymptomEntry) => {
    Alert.alert('Delete symptom?', `Remove "${entry.name}" from ${selectedLabel}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEntry(entry.id) },
    ]);
  };

  return (
    <>
      <Tabs.Screen
        options={{
          headerRight: ({ tintColor }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/log-symptom', params: { date: selectedDate } })}
              hitSlop={8}
              className="mr-4"
              accessibilityLabel="Log a symptom"
            >
              <Ionicons name="add" size={28} color={tintColor ?? colors.foreground} />
            </Pressable>
          ),
        }}
      />

      <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4">
        <MonthCalendar
          month={visibleMonth}
          selectedDate={selectedDate}
          markedDates={markedDates}
          onSelectDate={setSelectedDate}
          onChangeMonth={setVisibleMonth}
        />

        <View className="gap-2">
          <Text className="text-base font-semibold text-foreground">{selectedLabel}</Text>

          {dayEntries.length === 0 ? (
            <View className="items-center gap-1 rounded-xl border border-border p-6">
              <Text className="text-muted-foreground">No symptoms logged for this day.</Text>
              <Text className="text-sm text-muted-foreground">Tap + to add one.</Text>
            </View>
          ) : (
            dayEntries.map((entry) => (
              <View key={entry.id} className="gap-1 rounded-xl bg-card p-4">
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="flex-1 text-base font-semibold text-foreground">{entry.name}</Text>
                  <Text
                    className={`overflow-hidden rounded-full px-2.5 py-0.5 text-xs font-medium ${SEVERITY_STYLES[entry.severity]}`}
                  >
                    {entry.severity}
                  </Text>
                  <Pressable
                    onPress={() => confirmDelete(entry)}
                    hitSlop={8}
                    accessibilityLabel={`Delete ${entry.name}`}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.mutedForeground} />
                  </Pressable>
                </View>
                <Text className="text-xs text-muted-foreground">
                  Logged at{' '}
                  {new Date(entry.loggedAt).toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </Text>
                {entry.notes ? <Text className="text-sm text-foreground/80">{entry.notes}</Text> : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </>
  );
}

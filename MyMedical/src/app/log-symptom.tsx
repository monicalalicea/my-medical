import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '@/components/ui/text';
import { SEVERITIES, fromDateKey, toDateKey, useSymptoms, type Severity } from '@/src/lib/symptoms';
import { useThemeColors } from '@/src/lib/theme';

const COMMON_SYMPTOMS = ['Headache', 'Fatigue', 'Nausea', 'Dizziness', 'Fever', 'Cough', 'Pain', 'Anxiety'];

export default function LogSymptomScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const dateKey = date ?? toDateKey(new Date());
  const { addEntry } = useSymptoms();
  const colors = useThemeColors();

  const [name, setName] = useState('');
  const [severity, setSeverity] = useState<Severity>('Mild');
  const [notes, setNotes] = useState('');

  const canSave = name.trim().length > 0;

  const save = () => {
    if (!canSave) return;
    addEntry({ date: dateKey, name: name.trim(), severity, notes: notes.trim() || undefined });
    router.back();
  };

  const dateLabel = fromDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="gap-6 p-4" keyboardShouldPersistTaps="handled">
        <Text className="text-muted-foreground">{dateLabel}</Text>

        <View className="gap-2">
          <Text className="font-semibold text-foreground">Symptom</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="What are you feeling?"
            placeholderTextColor={colors.mutedForeground}
            className="rounded-lg border border-input px-3 py-3 text-base text-foreground"
            autoFocus
            returnKeyType="done"
          />
          <View className="flex-row flex-wrap gap-2">
            {COMMON_SYMPTOMS.map((symptom) => {
              const isActive = name.trim().toLowerCase() === symptom.toLowerCase();
              return (
                <Pressable
                  key={symptom}
                  onPress={() => setName(symptom)}
                  className={`rounded-full border px-3 py-1.5 ${
                    isActive ? 'border-primary bg-primary' : 'border-border'
                  }`}
                >
                  <Text className={`text-sm ${isActive ? 'text-primary-foreground' : 'text-foreground'}`}>
                    {symptom}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-2">
          <Text className="font-semibold text-foreground">Severity</Text>
          <View className="flex-row rounded-xl bg-muted p-1">
            {SEVERITIES.map((level) => {
              const isActive = severity === level;
              return (
                <Pressable
                  key={level}
                  onPress={() => setSeverity(level)}
                  className={`flex-1 items-center rounded-lg py-2.5 ${isActive ? 'bg-primary' : ''}`}
                  accessibilityState={{ selected: isActive }}
                >
                  <Text
                    className={`font-semibold ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`}
                  >
                    {level}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-2">
          <Text className="font-semibold text-foreground">Notes (optional)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Triggers, duration, what helped..."
            placeholderTextColor={colors.mutedForeground}
            className="min-h-24 rounded-lg border border-input px-3 py-3 text-base text-foreground"
            multiline
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={save}
          disabled={!canSave}
          className={`items-center rounded-xl bg-primary py-3.5 ${canSave ? '' : 'opacity-40'}`}
        >
          <Text className="font-semibold text-primary-foreground">Save Symptom</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

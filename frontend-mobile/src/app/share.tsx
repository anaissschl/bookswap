import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/action-button';
import { CoverCamera } from '@/components/cover-camera';
import { colors } from '@/constants/bookswap';
import { conditions } from '@/models/book';
import type { BookDraft, Cover } from '@/models/book';
import { shareBook } from '@/services/books';
import { useCatalogue } from '@/state/catalogue';

const emptyDraft: BookDraft = { title: '', author: '', condition: 'bon', year: '', description: '' };

function FormField({ label, multiline, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} multiline={multiline} style={[styles.input, multiline && styles.multiline]} {...props} />
    </View>
  );
}

export default function ShareScreen() {
  const router = useRouter();
  const { recordShare } = useCatalogue();
  const [draft, setDraft] = useState(emptyDraft);
  const [cover, setCover] = useState<Cover | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function setField<Key extends keyof BookDraft>(key: Key, value: BookDraft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function close() {
    router.dismissTo('/');
  }

  async function submit() {
    if (submittingRef.current || cameraOpen) return;
    const title = draft.title.trim();
    const author = draft.author.trim();
    const year = draft.year.trim();
    if (!title || !author) {
      setError('Indiquez le titre et l’auteur du livre.');
      return;
    }
    if (year && (!/^\d{4}$/.test(year) || Number(year) < 1000 || Number(year) > 2100)) {
      setError('Indiquez une année comprise entre 1000 et 2100.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    try {
      const book = await shareBook({ ...draft, title, author, year }, cover);
      recordShare(book);
      if (active.current) close();
    } catch (failure) {
      if (active.current) {
        setError(failure instanceof TypeError || !(failure instanceof Error)
          ? 'Impossible de joindre l’API BookSwap. Vérifiez la connexion et réessayez.'
          : failure.message);
      }
    } finally {
      submittingRef.current = false;
      if (active.current) setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <FormField label="Titre" value={draft.title} onChangeText={(value) => setField('title', value)} editable={!submitting} />
          <FormField label="Auteur" value={draft.author} onChangeText={(value) => setField('author', value)} editable={!submitting} />
          <View style={styles.field}>
            <Text style={styles.label}>État du livre</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel="État du livre" style={styles.actions}>
              {conditions.map(({ label, value }) => (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: draft.condition === value, disabled: submitting }}
                  disabled={submitting}
                  onPress={() => setField('condition', value)}
                  style={[styles.option, draft.condition === value && styles.selected]}>
                  <Text style={styles.optionText}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <FormField label="Année de publication" value={draft.year} inputMode="numeric" maxLength={4} onChangeText={(value) => setField('year', value)} editable={!submitting} />
          <FormField label="Description" value={draft.description} multiline onChangeText={(value) => setField('description', value)} editable={!submitting} />
          <CoverCamera cover={cover} open={cameraOpen} onOpenChange={setCameraOpen} onChange={setCover} disabled={submitting} />
          <View style={styles.actions}>
            <ActionButton label="Annuler" variant="outline" disabled={submitting} onPress={close} />
            <ActionButton label={submitting ? 'Envoi…' : 'Partager'} disabled={submitting || cameraOpen} onPress={submit} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 16, gap: 16 },
  field: { gap: 6 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  input: { backgroundColor: colors.white, color: colors.text, borderColor: colors.fieldBorder, borderWidth: 1, borderRadius: 10, minHeight: 46, paddingHorizontal: 12, fontSize: 16 },
  multiline: { minHeight: 94, paddingVertical: 10, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, borderColor: colors.fieldBorder, borderWidth: 1, backgroundColor: colors.white },
  selected: { backgroundColor: colors.accent, borderColor: colors.text },
  optionText: { color: colors.text, fontWeight: '600' },
  error: { color: colors.error, backgroundColor: colors.errorBackground, padding: 12, borderRadius: 10 },
});

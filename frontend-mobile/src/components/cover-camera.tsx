import { CameraView, useCameraPermissions } from 'expo-camera';
import type { CameraType } from 'expo-camera';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { colors } from '@/constants/bookswap';
import type { Cover } from '@/models/book';
import { coverUri } from '@/services/books';

type Props = {
  cover: Cover | null;
  open: boolean;
  disabled: boolean;
  onChange: (cover: Cover | null) => void;
  onOpenChange: (open: boolean) => void;
};

export function CoverCamera({ cover, open, disabled, onChange, onOpenChange }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const camera = useRef<CameraView>(null);
  const pending = useRef(false);

  async function openCamera() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setReady(false);
    setError('');
    try {
      const granted = permission?.granted || (await requestPermission()).granted;
      if (!granted) {
        setError('Autorisez la caméra dans les réglages pour prendre une photo.');
        return;
      }
      onOpenChange(true);
    } catch {
      setError('Impossible d’accéder à la caméra.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function capture() {
    if (!ready || pending.current || !camera.current) return;
    pending.current = true;
    setBusy(true);
    setError('');

    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.65, imageType: 'jpg' });
      if (!photo) throw new Error('Photo indisponible');
      onChange(photo);
      onOpenChange(false);
    } catch {
      setError('La photo n’a pas pu être prise. Réessayez.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={styles.section}>
      <Text style={styles.label}>Photo de couverture (facultative)</Text>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {open ? (
        <>
          <CameraView
            key={facing}
            ref={camera}
            facing={facing}
            style={styles.preview}
            onCameraReady={() => setReady(true)}
            onMountError={() => {
              setError('Impossible de démarrer cette caméra.');
              onOpenChange(false);
            }}
          />
          <View style={styles.actions}>
            <ActionButton label="Capturer" disabled={!ready || busy} onPress={capture} />
            <ActionButton label="Retourner la caméra" variant="outline" disabled={busy} onPress={() => {
              setReady(false);
              setFacing(facing === 'back' ? 'front' : 'back');
            }} />
            <ActionButton label="Fermer la caméra" variant="outline" disabled={busy} onPress={() => onOpenChange(false)} />
          </View>
        </>
      ) : (
        <>
          {cover && <Image accessible accessibilityLabel="Aperçu de la couverture" source={coverUri(cover)} contentFit="contain" style={styles.preview} />}
          <View style={styles.actions}>
            <ActionButton label={cover ? 'Reprendre la photo' : 'Prendre une photo'} variant="outline" disabled={disabled || busy} onPress={openCamera} />
            {cover && <ActionButton label="Retirer la photo" variant="outline" disabled={disabled} onPress={() => onChange(null)} />}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  error: { color: colors.error },
  preview: { width: '100%', aspectRatio: 4 / 3, maxHeight: 360, backgroundColor: colors.text, borderRadius: 10, overflow: 'hidden' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

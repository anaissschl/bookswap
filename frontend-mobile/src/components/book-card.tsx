import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { colors, headingFont } from '@/constants/bookswap';
import type { Book } from '@/models/book';

export function BookCard({ book, halfWidth }: { book: Book; halfWidth: boolean }) {
  return (
    <View style={[styles.card, halfWidth && styles.halfWidth]}>
      <Image source={book.image} contentFit="cover" style={styles.cover} />
      <View style={styles.details}>
        <Text accessibilityRole="header" style={styles.title}>{book.title}</Text>
        <Text style={styles.author}>{book.author}</Text>
        <Text style={styles.description}>{book.description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, padding: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 14 },
  halfWidth: { width: '48.8%' },
  cover: { width: 72, aspectRatio: 2 / 3, borderRadius: 8, backgroundColor: colors.success },
  details: { flex: 1, gap: 4 },
  title: { color: colors.primary, fontFamily: headingFont, fontWeight: '700', fontSize: 19 },
  author: { color: colors.muted, fontStyle: 'italic', fontSize: 14 },
  description: { color: colors.text, fontSize: 15, lineHeight: 21 },
});

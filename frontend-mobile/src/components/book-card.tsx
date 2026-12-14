import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { bodyText, colors, headingFont } from '@/constants/bookswap';
import type { Book } from '@/models/book';

export function BookCard({ book }: { book: Book }) {
  return (
    <View style={styles.card}>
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
  card: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(0, 0, 0, 0.175)', backgroundColor: colors.white, borderRadius: 6 },
  cover: { width: 80, aspectRatio: 2 / 3, borderRadius: 6, backgroundColor: colors.coverBackground },
  details: { flex: 1 },
  title: { ...bodyText, color: colors.text, fontFamily: headingFont, fontWeight: '700', fontSize: 20, marginBottom: 4 },
  author: { ...bodyText, color: colors.muted, fontSize: 14, lineHeight: 21, marginBottom: 8 },
  description: { ...bodyText, color: colors.text, fontSize: 14, lineHeight: 21 },
});

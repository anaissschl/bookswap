import type { ReactElement, Ref } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { BookCard } from '@/components/book-card';
import { bodyText, breakpoints, colors } from '@/constants/bookswap';
import type { Book } from '@/models/book';

type Props = {
  books: Book[];
  width: number;
  containerStyle: StyleProp<ViewStyle>;
  bottomPadding: number;
  loading: boolean;
  hasError: boolean;
  onRefresh: () => void;
  listRef: Ref<FlatList<Book>>;
  children: ReactElement;
};

function BookSeparator() {
  return <View style={styles.separator} />;
}

export function BookGrid({ books, width, containerStyle, bottomPadding, loading, hasError, onRefresh, listRef, children }: Props) {
  const columns = width >= breakpoints.lg ? 3 : width >= breakpoints.md ? 2 : 1;

  return (
    <FlatList
      ref={listRef}
      key={columns}
      style={styles.list}
      data={books}
      numColumns={columns}
      keyExtractor={(book) => String(book.id)}
      renderItem={({ item }) => (
        <View style={columns === 1 ? containerStyle : [styles.cell, { width: `${100 / columns}%` }]}>
          <BookCard book={item} />
        </View>
      )}
      columnWrapperStyle={columns > 1 ? [containerStyle, styles.row] : undefined}
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      ItemSeparatorComponent={BookSeparator}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} colors={[colors.primary]} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={children}
      ListEmptyComponent={loading ? <ActivityIndicator accessibilityLabel="Chargement des livres" color={colors.primary} /> : (
        hasError ? undefined : <Text accessibilityLiveRegion="polite" style={styles.empty}>Aucun livre ne correspond à votre recherche.</Text>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.background },
  row: { paddingHorizontal: 4 },
  cell: { paddingHorizontal: 8 },
  separator: { height: 16 },
  empty: { ...bodyText, color: colors.muted, textAlign: 'center', padding: 24 },
});

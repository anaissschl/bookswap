import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/action-button';
import { BookCard } from '@/components/book-card';
import { colors, headingFont } from '@/constants/bookswap';
import { useLocationLabel } from '@/hooks/use-location-label';
import { filterBooks } from '@/models/book';
import { useCatalogue } from '@/state/catalogue';

export default function CatalogueScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columns = width >= 768 ? 2 : 1;
  const { books, query, setQuery, lastSharedTitle, loading, error, refresh } = useCatalogue();
  const { label, locating, locationError, locate } = useLocationLabel();
  const visibleBooks = filterBooks(books, query);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <FlatList
        key={columns}
        data={visibleBooks}
        numColumns={columns}
        keyExtractor={(book) => String(book.id)}
        renderItem={({ item }) => <BookCard book={item} halfWidth={columns === 2} />}
        columnWrapperStyle={columns === 2 ? styles.row : undefined}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} colors={[colors.primary]} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.hero}>
              <Text accessibilityRole="header" style={styles.heroTitle}>Échangez vos livres</Text>
              <Text style={styles.heroText}>Donnez une seconde vie aux livres que vous avez lus.</Text>
              <ActionButton label="Partager un livre" variant="accent" onPress={() => router.push('/share')} />
            </View>

            <View style={styles.location}>
              {label ? <Text accessibilityLiveRegion="polite" style={styles.muted}>📍 {label}</Text> : (
                <ActionButton label={locating ? 'Localisation…' : 'Afficher ma localisation'} variant="outline" disabled={locating} onPress={locate} />
              )}
              {locationError ? <Text accessibilityRole="alert" style={styles.errorText}>{locationError}</Text> : null}
            </View>

            <Text accessibilityRole="header" style={styles.sectionTitle}>Livres à échanger</Text>
            <TextInput
              accessibilityLabel="Rechercher par titre ou auteur"
              placeholder="Rechercher par titre ou auteur"
              placeholderTextColor={colors.muted}
              style={styles.search}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            {lastSharedTitle ? (
              <Text accessibilityLiveRegion="polite" style={styles.success}>« {lastSharedTitle} » a été partagé.</Text>
            ) : null}
            {error ? (
              <View style={styles.error}>
                <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text>
                <ActionButton label="Réessayer" variant="outline" onPress={refresh} />
              </View>
            ) : null}
          </View>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator accessibilityLabel="Chargement des livres" color={colors.primary} /> : (
          error ? undefined : <Text accessibilityLiveRegion="polite" style={styles.muted}>Aucun livre ne correspond à votre recherche.</Text>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 1000, alignSelf: 'center', padding: 16, gap: 12 },
  row: { justifyContent: 'space-between' },
  header: { gap: 12 },
  hero: { backgroundColor: colors.primary, borderRadius: 18, padding: 22, gap: 12 },
  heroTitle: { fontFamily: headingFont, color: colors.white, fontWeight: '700', fontSize: 32 },
  heroText: { color: colors.white, fontSize: 16, lineHeight: 23 },
  location: { alignItems: 'flex-start', gap: 8 },
  muted: { color: colors.muted, fontSize: 15 },
  sectionTitle: { color: colors.text, fontFamily: headingFont, fontWeight: '700', fontSize: 24 },
  search: { color: colors.text, borderColor: colors.fieldBorder, borderWidth: 1, backgroundColor: colors.white, borderRadius: 10, minHeight: 46, paddingHorizontal: 12, fontSize: 16 },
  success: { color: colors.primary, backgroundColor: colors.success, borderRadius: 10, padding: 12 },
  error: { backgroundColor: colors.errorBackground, borderRadius: 10, padding: 12, gap: 8 },
  errorText: { color: colors.error, fontSize: 15 },
});

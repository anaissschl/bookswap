import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef } from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/action-button';
import { BookCard } from '@/components/book-card';
import { Navbar } from '@/components/navbar';
import { bodyText, breakpoints, colors, getContainerMaxWidth, headingFont } from '@/constants/bookswap';
import { useLocationLabel } from '@/hooks/use-location-label';
import { useScreenWidth } from '@/hooks/use-screen-width';
import { filterBooks } from '@/models/book';
import type { Book } from '@/models/book';
import { useCatalogue } from '@/state/catalogue';

function BookSeparator() {
  return <View style={styles.separator} />;
}

export default function CatalogueScreen() {
  const router = useRouter();
  const width = useScreenWidth();
  const tablet = width >= breakpoints.md;
  const desktop = width >= breakpoints.lg;
  const columns = desktop ? 3 : tablet ? 2 : 1;
  const maxWidth = getContainerMaxWidth(width);
  const frame = [styles.container, { maxWidth }];
  const verticalSpace = desktop ? 48 : 24;
  const heroFontSize = Math.min(56, 23.6 + width * 0.027);
  const sectionFontSize = Math.min(32, 21.2 + width * 0.009);
  const gridWidth = (maxWidth ?? width) - 8;
  const searchColumns = desktop ? 5 : 6;
  const searchWidth = tablet ? gridWidth * searchColumns / 12 - 16 : undefined;
  const list = useRef<FlatList<Book>>(null);
  const mainOffset = useRef(0);
  const sectionOffset = useRef(0);
  const { books, query, setQuery, lastSharedTitle, loading, error, refresh } = useCatalogue();
  const location = useLocationLabel();
  const visibleBooks = filterBooks(books, query);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  function scrollTo(target: 'accueil' | 'catalogue') {
    if (Platform.OS === 'web') {
      document.getElementById(target)?.scrollIntoView();
      return;
    }
    const offset = target === 'accueil' ? 0 : mainOffset.current + sectionOffset.current;
    list.current?.scrollToOffset({ offset });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <FlatList
        ref={list}
        style={styles.list}
        key={columns}
        data={visibleBooks}
        numColumns={columns}
        keyExtractor={(book) => String(book.id)}
        renderItem={({ item }) => (
          <View style={columns === 1 ? frame : [styles.cell, { width: `${100 / columns}%` }]}>
            <BookCard book={item} />
          </View>
        )}
        columnWrapperStyle={columns > 1 ? [frame, styles.row] : undefined}
        contentContainerStyle={{ paddingBottom: verticalSpace }}
        ItemSeparatorComponent={BookSeparator}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} colors={[colors.primary]} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={(
          <View nativeID="accueil">
            <Navbar
              expanded={tablet}
              maxWidth={maxWidth}
              onHome={() => scrollTo('accueil')}
              onCatalogue={() => scrollTo('catalogue')}
              location={location}
            />
            <View style={frame} onLayout={(event) => { mainOffset.current = event.nativeEvent.layout.y; }}>
              <View style={[
                styles.hero, desktop && styles.heroWide,
                { padding: tablet ? 48 : 24, marginVertical: verticalSpace },
              ]}>
                <View style={styles.heroCopy}>
                  <Text accessibilityRole="header" style={[styles.heroTitle, { fontSize: heroFontSize, lineHeight: heroFontSize * 1.2 }]}>
                    Échangez vos livres
                  </Text>
                  <Text style={styles.heroText}>Donnez une seconde vie aux livres que vous avez lus.</Text>
                </View>
                <View style={width >= breakpoints.sm && !desktop && styles.shareButton}>
                  <ActionButton label="Partager un livre" variant="accent" onPress={() => router.push('/share')} />
                </View>
              </View>

              <View
                nativeID="catalogue"
                style={[styles.catalogueHeading, tablet && styles.catalogueHeadingWide]}
                onLayout={(event) => { sectionOffset.current = event.nativeEvent.layout.y; }}>
                <Text accessibilityRole="header" style={[styles.sectionTitle, { fontSize: sectionFontSize, lineHeight: sectionFontSize * 1.2 }]}>
                  Livres à échanger
                </Text>
                <View style={[styles.searchForm, { width: searchWidth }]}>
                  <Text style={styles.searchLabel}>Rechercher un livre</Text>
                  <TextInput
                    role="searchbox"
                    accessibilityLabel="Rechercher un livre"
                    placeholder="Titre ou auteur"
                    placeholderTextColor={colors.muted}
                    style={styles.search}
                    value={query}
                    onChangeText={setQuery}
                    returnKeyType="search"
                    clearButtonMode="while-editing"
                  />
                </View>
              </View>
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
          </View>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator accessibilityLabel="Chargement des livres" color={colors.primary} /> : (
          error ? undefined : <Text accessibilityLiveRegion="polite" style={styles.empty}>Aucun livre ne correspond à votre recherche.</Text>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  list: { backgroundColor: colors.background },
  container: { width: '100%', alignSelf: 'center', paddingHorizontal: 12 },
  row: { paddingHorizontal: 4 },
  cell: { paddingHorizontal: 8 },
  separator: { height: 16 },
  hero: { backgroundColor: colors.primary, borderRadius: 16, gap: 24 },
  heroWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  heroCopy: { flexGrow: 1, flexShrink: 1, gap: 8 },
  heroTitle: { ...bodyText, fontFamily: headingFont, color: colors.white, fontWeight: '300' },
  heroText: { ...bodyText, color: colors.white, fontSize: 20, lineHeight: 30, fontWeight: '300' },
  shareButton: { alignSelf: 'flex-start' },
  catalogueHeading: { gap: 16, marginBottom: 24 },
  catalogueHeadingWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionTitle: { ...bodyText, color: colors.text, fontFamily: headingFont, fontWeight: '700', flexGrow: 1, flexShrink: 1 },
  searchForm: { gap: 8 },
  searchLabel: { ...bodyText, color: colors.text },
  search: { ...bodyText, color: colors.text, borderColor: colors.fieldBorder, borderWidth: 1, backgroundColor: colors.white, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, minHeight: 38 },
  empty: { ...bodyText, color: colors.muted, textAlign: 'center', padding: 24 },
  success: { ...bodyText, color: colors.primary, backgroundColor: colors.success, borderRadius: 6, padding: 16, marginBottom: 16 },
  error: { backgroundColor: colors.errorBackground, borderRadius: 6, padding: 16, gap: 8, marginBottom: 16 },
  errorText: { ...bodyText, color: colors.error },
});

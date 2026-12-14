import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { bodyText, colors } from '@/constants/bookswap';

type Props = {
  expanded: boolean;
  maxWidth?: number;
  onHome: () => void;
  onCatalogue: () => void;
  location: {
    label: string;
    locating: boolean;
    locationError: string;
    locate: () => void;
  };
};

const placeholders = ['Mes livres', 'Messages', 'Profil'];
const stayOnPage = () => {};

function MenuLink({ label, onPress, expanded }: { label: string; onPress: () => void; expanded: boolean }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={[styles.link, expanded && styles.wideLink]}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

export function Navbar({ expanded, maxWidth, onHome, onCatalogue, location }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { label, locating, locationError, locate } = location;
  const locationLabel = label ? `📍 ${label}` : locating ? '📍 Localisation…' : '📍 Afficher ma localisation';

  return (
    <View role="navigation" accessibilityLabel="Navigation principale" style={styles.navbar}>
      <View style={[styles.container, { maxWidth }, expanded && styles.expandedContainer]}>
        <View style={styles.topRow}>
          <Pressable accessibilityRole="link" onPress={onHome} style={styles.brand}>
            <Text style={styles.brandText}>BookSwap</Text>
          </Pressable>
          {expanded ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Menu principal"
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              hitSlop={3}
              onPress={() => setMenuOpen((open) => !open)}
              style={styles.toggler}>
              <View style={styles.icon}>
                <View style={styles.iconLine} />
                <View style={styles.iconLine} />
                <View style={styles.iconLine} />
              </View>
            </Pressable>
          )}
        </View>

        <View nativeID="menu-principal" style={[expanded && styles.wideMenu, !expanded && !menuOpen && styles.hiddenMenu]}>
          <MenuLink label="Accueil" onPress={onHome} expanded={expanded} />
          <MenuLink label="Catalogue" onPress={onCatalogue} expanded={expanded} />
          {placeholders.map((item) => <MenuLink key={item} label={item} onPress={stayOnPage} expanded={expanded} />)}
          <View style={styles.location}>
            {label || locating ? (
              <Text accessibilityLiveRegion="polite" style={[styles.link, styles.linkText, expanded && styles.wideLink]}>{locationLabel}</Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={locate} style={[styles.link, expanded && styles.wideLink]}>
                <Text style={styles.linkText}>{locationLabel}</Text>
              </Pressable>
            )}
            {locationError ? <Text accessibilityRole="alert" style={styles.locationError}>{locationError}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  container: { width: '100%', alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  expandedContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { paddingVertical: 5 },
  brandText: { ...bodyText, color: colors.primary, fontSize: 20, fontWeight: '700', lineHeight: 30 },
  toggler: { width: 56, height: 40, borderWidth: 1, borderColor: 'rgba(0, 0, 0, 0.15)', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  icon: { gap: 6 },
  iconLine: { width: 24, height: 2, borderRadius: 1, backgroundColor: colors.muted },
  wideMenu: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 1, columnGap: 16 },
  hiddenMenu: { display: 'none' },
  link: { paddingVertical: 8 },
  wideLink: { paddingHorizontal: 8 },
  linkText: { ...bodyText, color: 'rgba(0, 0, 0, 0.65)' },
  location: { flexShrink: 1 },
  locationError: { ...bodyText, color: colors.error, fontSize: 14, lineHeight: 21, paddingBottom: 8 },
});

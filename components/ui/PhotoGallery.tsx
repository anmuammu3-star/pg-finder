import { Image } from 'expo-image';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PhotoGalleryProps {
  photos: string[];
  height?: number;
}

export function PhotoGallery({ photos, height = 270 }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);
  const mainListRef = useRef<FlatList<string>>(null);

  const safePhotos =
    photos.length > 0
      ? photos
      : [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
        ];

  const jumpTo = (index: number) => {
    const clamped = Math.max(0, Math.min(safePhotos.length - 1, index));
    setActiveIndex(clamped);
    mainListRef.current?.scrollToIndex({ index: clamped, animated: true });
  };

  return (
    <View>
      <View style={[styles.carouselWrap, { height }]}>
        <FlatList
          ref={mainListRef}
          data={safePhotos}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, idx) => `${item}-${idx}`}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveIndex(idx);
          }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setFullscreenVisible(true)}
              accessibilityRole="imagebutton"
              accessibilityLabel="Open fullscreen photo viewer"
            >
              <Image
                source={{ uri: item }}
                style={{ width: SCREEN_WIDTH, height }}
                contentFit="cover"
                transition={200}
              />
            </Pressable>
          )}
        />

        <View style={styles.counterPill}>
          <Images size={13} color={Palette.white} />
          <Text style={styles.counterText}>
            {activeIndex + 1} / {safePhotos.length}
          </Text>
        </View>

        <View style={styles.dotsRow}>
          {safePhotos.map((_, idx) => (
            <View
              key={idx}
              style={[styles.dot, idx === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      </View>

      {safePhotos.length > 1 ? (
        <FlatList
          data={safePhotos}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbList}
          keyExtractor={(item, idx) => `thumb-${item}-${idx}`}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => jumpTo(index)}
              style={[
                styles.thumbWrap,
                index === activeIndex && styles.thumbWrapActive,
              ]}
            >
              <Image
                source={{ uri: item }}
                style={styles.thumbImage}
                contentFit="cover"
              />
            </Pressable>
          )}
        />
      ) : null}

      <Modal
        visible={fullscreenVisible}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setFullscreenVisible(false)}
      >
        <SafeAreaView style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalCounter}>
              Photo {activeIndex + 1} of {safePhotos.length}
            </Text>
            <Pressable
              onPress={() => setFullscreenVisible(false)}
              style={styles.closeBtn}
              accessibilityLabel="Close photo viewer"
            >
              <X size={22} color={Palette.white} />
            </Pressable>
          </View>

          <View style={styles.modalImageWrap}>
            <Image
              source={{ uri: safePhotos[activeIndex] }}
              style={styles.modalImage}
              contentFit="contain"
            />
          </View>

          {safePhotos.length > 1 ? (
            <View style={styles.modalNavRow}>
              <Pressable
                onPress={() => jumpTo(activeIndex - 1)}
                disabled={activeIndex === 0}
                style={[styles.navCircle, activeIndex === 0 && styles.navDisabled]}
              >
                <ChevronLeft size={22} color={Palette.white} />
              </Pressable>
              <Pressable
                onPress={() => jumpTo(activeIndex + 1)}
                disabled={activeIndex === safePhotos.length - 1}
                style={[
                  styles.navCircle,
                  activeIndex === safePhotos.length - 1 && styles.navDisabled,
                ]}
              >
                <ChevronRight size={22} color={Palette.white} />
              </Pressable>
            </View>
          ) : null}
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  carouselWrap: {
    position: 'relative',
    backgroundColor: Palette.surfaceSecondary,
  },
  counterPill: {
    position: 'absolute',
    right: Spacing.base,
    bottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 27, 21, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  counterText: {
    color: Palette.white,
    fontSize: 12,
    fontWeight: '600',
  },
  dotsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    pointerEvents: 'none',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    width: 18,
    backgroundColor: Palette.white,
  },
  thumbList: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  thumbWrap: {
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbWrapActive: {
    borderColor: Palette.forest,
  },
  thumbImage: {
    width: 68,
    height: 50,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: '#0A130E',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  modalCounter: {
    color: Palette.white,
    fontSize: 15,
    fontWeight: '600',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImageWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: '82%',
  },
  modalNavRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  navCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: {
    opacity: 0.35,
  },
});

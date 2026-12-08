import { NativeModules, Platform } from 'react-native';
import { DailyQuote, PGListing, SmartMatchResult } from '@/types';
import { formatCurrency } from '@/utils/smartMatch';

interface PGWidgetNativeModule {
  updateWidgetData: (
    quote: string,
    author: string,
    topPgTitle: string,
    topPgMeta: string,
    matchBadge: string
  ) => Promise<number>;
}

const nativeWidget = NativeModules.PGWidgetModule as PGWidgetNativeModule | undefined;

export async function syncAndroidHomeWidget(params: {
  quote: DailyQuote;
  topPg?: PGListing;
  topMatch?: SmartMatchResult;
  favouritesCount?: number;
}): Promise<boolean> {
  if (Platform.OS !== 'android' || !nativeWidget?.updateWidgetData) {
    return false;
  }

  try {
    const title = params.topPg
      ? params.topPg.title
      : 'Explore PG Listings';
    const meta = params.topPg
      ? `${params.topPg.area}, ${params.topPg.city} • From ${formatCurrency(params.topPg.rentMin)}/mo`
      : `${params.favouritesCount ?? 0} saved PGs ready to review`;
    const badge = params.topMatch
      ? `${params.topMatch.totalScore}% Match`
      : 'Daily Quote';

    await nativeWidget.updateWidgetData(
      params.quote.text,
      params.quote.author,
      title,
      meta,
      badge
    );
    return true;
  } catch {
    return false;
  }
}

export function isAndroidWidgetBridgeAvailable(): boolean {
  return Platform.OS === 'android' && Boolean(nativeWidget?.updateWidgetData);
}

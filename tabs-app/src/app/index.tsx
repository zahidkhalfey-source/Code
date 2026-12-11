import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SMART_VIEWS, SmartViewId } from '../model/smartViews';
import { useStore } from '../store/store';
import { ListPage } from '../ui/ListPage';
import { SideTabs } from '../ui/SideTabs';
import { SmartViewPage } from '../ui/SmartViewPage';
import { useTheme } from '../ui/theme';

export default function Home() {
  const t = useTheme();
  const active = useStore((s) => s.activeTab);
  const listExists = useStore((s) => !!s.db.lists[active] && !s.db.lists[active].deletedAt);
  const smart = SMART_VIEWS.find((v) => v.id === active)?.id as SmartViewId | undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top', 'bottom']}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <SideTabs />
        <View style={{ flex: 1, paddingLeft: 14 }}>
          {listExists ? <ListPage key={active} listId={active} /> : <SmartViewPage key={smart ?? 'today'} view={smart ?? 'today'} />}
        </View>
      </View>
    </SafeAreaView>
  );
}

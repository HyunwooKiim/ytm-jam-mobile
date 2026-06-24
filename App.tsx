import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import { SvgXml } from 'react-native-svg';

const IFrame = 'iframe' as any;
const YAM_RED = '#FF0023';
const YAM_BG = '#020617';
const GLASS_BG = 'rgba(9, 14, 27, 0.62)';
const GLASS_PANEL = 'rgba(255, 255, 255, 0.075)';
const GLASS_STROKE = 'rgba(255, 255, 255, 0.18)';
const GLASS_STROKE_SOFT = 'rgba(255, 255, 255, 0.1)';
const WEB_GLASS_BLUR = Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' } as any) : {};
const GOOGLE_PROFILE_NAME = 'Hyunwoo';
const GOOGLE_PROFILE_ID = 'hyunwoo';

const YAM_ICON_SVG = `
<svg width="208" height="208" viewBox="0 0 208 208" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="104" cy="104" r="88" fill="white"/>
<path d="M104 16C152.601 16 192 55.3989 192 104C192 120.971 187.194 136.819 178.871 150.261L178.735 149.281H170.312V161.851C169.912 162.308 169.51 162.761 169.102 163.21V160.272L168.266 160.306L168.434 156.27C168.434 153.754 167.609 151.906 165.96 150.725C164.333 149.543 161.736 148.953 158.171 148.953C156.388 148.953 154.75 149.149 153.257 149.543C151.764 149.915 150.817 150.221 150.416 150.462C150.015 150.681 149.714 150.866 149.514 151.02V159.649L150.249 159.223C150.717 158.938 151.474 158.653 152.521 158.369C153.591 158.085 154.706 157.942 155.864 157.942C157.58 157.942 158.438 158.326 158.438 159.091C154.873 159.244 152.377 159.715 150.951 160.502C149.525 161.267 148.812 162.569 148.812 164.406C148.812 167.469 150.65 169 154.327 169C157.001 169 158.951 168.245 160.177 166.736C160.177 166.977 160.277 167.272 160.478 167.622C160.611 167.863 160.801 168.081 161.046 168.278C161.291 168.453 161.67 168.617 162.183 168.771C162.504 168.866 162.895 168.932 163.355 168.968C147.707 183.273 126.873 192 104 192C55.3989 192 16 152.601 16 104C16 55.3989 55.3989 16 104 16ZM135.376 146V160.174C134.017 160.152 132.891 159.966 132 159.616V167.818L132.702 168.114C133.17 168.311 133.995 168.508 135.176 168.705C136.379 168.902 137.705 169 139.153 169C141.805 169 143.755 168.464 145.003 167.393C146.273 166.321 146.908 164.68 146.908 162.471V146H135.376ZM169.102 167.721C168.7 168.049 168.01 168.344 167.029 168.606C166.049 168.869 165.124 169 164.255 169C163.93 169 163.63 168.989 163.355 168.968C165.358 167.137 167.276 165.216 169.102 163.21V167.721ZM195.415 148.953C197.599 148.953 199.237 149.543 200.329 150.725C201.443 151.906 202 153.623 202 155.876V168.672H192.54V158.271C192.54 158.008 192.44 157.79 192.239 157.615C192.061 157.418 191.839 157.319 191.571 157.319C191.304 157.319 191.081 157.418 190.902 157.615C190.724 157.79 190.635 158.008 190.635 158.271V168.672H181.71V158.271C181.71 158.008 181.609 157.79 181.409 157.615C181.231 157.418 180.997 157.319 180.707 157.319C180.44 157.319 180.217 157.418 180.039 157.615C179.861 157.79 179.772 158.008 179.771 158.271V168.672H170.312V161.851C173.468 158.236 176.333 154.36 178.871 150.261L179.069 151.676C179.159 151.435 179.359 151.14 179.671 150.79C179.983 150.44 180.317 150.145 180.674 149.904C181.654 149.27 182.947 148.953 184.552 148.953C187.159 148.953 188.975 149.806 190 151.512C190.178 151.184 190.413 150.867 190.702 150.561C190.992 150.233 191.56 149.882 192.406 149.511C193.275 149.139 194.279 148.953 195.415 148.953ZM158.974 161.486C158.974 161.771 158.884 162.001 158.706 162.176C158.55 162.351 158.327 162.438 158.037 162.438C157.77 162.437 157.535 162.351 157.335 162.176C157.157 162.001 157.068 161.771 157.068 161.486V160.699L158.974 160.174V161.486ZM104 58C78.6 58 58 78.6 58 104C58 129.4 78.6 150 104 150C129.4 150 150 129.4 150 104C150 78.6 129.4 58 104 58ZM104 62C127.1 62 146 80.8 146 104C146 127.2 127.2 146 104 146C80.8 146 62 127.2 62 104C62 80.8 80.9 62 104 62ZM88 127L127 103L88 81V127Z" fill="#FF0023"/>
</svg>`;

type Role = 'HOST' | 'PARTICIPANT';

type Participant = {
  userId: string;
  name: string;
  role: Role;
  connected: boolean;
  joinedAt: string;
};

type RoomState = {
  roomId: string;
  roomName: string;
  hostId: string;
  participants: Participant[];
  version: number;
};

function createInitialRoom(): RoomState {
  return {
    roomId: 'public-room',
    roomName: 'YouTube Music Jam',
    hostId: GOOGLE_PROFILE_ID,
    participants: [
      {
        userId: GOOGLE_PROFILE_ID,
        name: GOOGLE_PROFILE_NAME,
        role: 'HOST',
        connected: true,
        joinedAt: '2026-06-23T08:00:00.000Z',
      },
      {
        userId: 'guest-01',
        name: 'Jisoo',
        role: 'PARTICIPANT',
        connected: true,
        joinedAt: '2026-06-23T08:02:00.000Z',
      },
      {
        userId: 'guest-02',
        name: 'Mina',
        role: 'PARTICIPANT',
        connected: false,
        joinedAt: '2026-06-23T08:04:00.000Z',
      },
    ],
    version: 1,
  };
}

function App() {
  const [room, setRoom] = useState<RoomState>(() => createInitialRoom());
  const [roomIdDraft, setRoomIdDraft] = useState('public-room');
  const [roomNameDraft, setRoomNameDraft] = useState('YouTube Music Jam');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const currentUserId = useMemo(() => GOOGLE_PROFILE_ID, []);
  const isCurrentUserHost = room.hostId === currentUserId;
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const isWidePanel = windowWidth >= 760;
  const expandedHeight = useMemo(() => Math.min(Math.round(windowHeight * 0.68), 760), [windowHeight]);
  const collapsedHeight = 90;
  const sheetHeight = useRef(new Animated.Value(expandedHeight)).current;
  const [sheetTargetHeight, setSheetTargetHeight] = useState(expandedHeight);
  const currentSheetHeightRef = useRef(expandedHeight);
  const dragStartHeightRef = useRef(expandedHeight);
  const lastOpenHeightRef = useRef(expandedHeight);

  useEffect(() => {
    const id = sheetHeight.addListener(({ value }) => {
      currentSheetHeightRef.current = value;
    });
    return () => {
      sheetHeight.removeListener(id);
    };
  }, [sheetHeight]);

  useEffect(() => {
    const nextHeight = isCollapsed ? collapsedHeight : sheetTargetHeight;
    currentSheetHeightRef.current = nextHeight;
    Animated.timing(sheetHeight, {
      toValue: nextHeight,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [collapsedHeight, isCollapsed, sheetHeight, sheetTargetHeight]);

  useEffect(() => {
    if (!isCollapsed && sheetTargetHeight > collapsedHeight) {
      setSheetTargetHeight((current) => Math.max(current, collapsedHeight));
    }
  }, [collapsedHeight, isCollapsed, sheetTargetHeight]);

  useEffect(() => {
    setRoomNameDraft(room.roomName);
  }, [room.roomName]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 2,
        onMoveShouldSetPanResponderCapture: (_, gesture) => Math.abs(gesture.dy) > 2,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          dragStartHeightRef.current = currentSheetHeightRef.current;
        },
        onPanResponderMove: (_, gesture) => {
          const nextHeight = clamp(
            dragStartHeightRef.current - gesture.dy,
            collapsedHeight,
            expandedHeight
          );
          sheetHeight.setValue(nextHeight);
          currentSheetHeightRef.current = nextHeight;
        },
        onPanResponderRelease: () => {
          const shouldCollapse = currentSheetHeightRef.current <= collapsedHeight + 1;
          const nextHeight = shouldCollapse ? collapsedHeight : currentSheetHeightRef.current;
          if (!shouldCollapse) {
            lastOpenHeightRef.current = nextHeight;
          }
          setIsCollapsed(shouldCollapse);
          setSheetTargetHeight(nextHeight);
          currentSheetHeightRef.current = nextHeight;
          Animated.spring(sheetHeight, {
            toValue: nextHeight,
            tension: 80,
            friction: 14,
            useNativeDriver: false,
          }).start();
        },
        onPanResponderTerminate: () => {
          const shouldCollapse = currentSheetHeightRef.current <= collapsedHeight + 1;
          const nextHeight = shouldCollapse ? collapsedHeight : currentSheetHeightRef.current;
          if (!shouldCollapse) {
            lastOpenHeightRef.current = nextHeight;
          }
          setIsCollapsed(shouldCollapse);
          setSheetTargetHeight(nextHeight);
          currentSheetHeightRef.current = nextHeight;
          Animated.spring(sheetHeight, {
            toValue: nextHeight,
            tension: 80,
            friction: 14,
            useNativeDriver: false,
          }).start();
        },
      }),
    [collapsedHeight, expandedHeight, sheetHeight]
  );

  const connectedParticipants = useMemo(
    () => room.participants.filter((participant) => participant.connected),
    [room.participants]
  );

  function updateRoom(mutator: (current: RoomState) => RoomState) {
    setRoom((current) => {
      const next = mutator(current);
      return {
        ...next,
        version: current.version + 1,
      };
    });
  }

  function joinRoom() {
    const nextRoomId = normalizeId(roomIdDraft) || 'public-room';
    const nextName = GOOGLE_PROFILE_NAME;
    const nextUserId = currentUserId;

    updateRoom((current) => {
      const isNewLocalRoom = current.roomId !== nextRoomId;
      const baseParticipants = isNewLocalRoom ? [] : current.participants;
      const nextHostId = baseParticipants.length === 0 ? nextUserId : current.hostId;
      const nextRole: Role = nextHostId === nextUserId ? 'HOST' : 'PARTICIPANT';
      const nextRoomName = isNewLocalRoom ? roomNameDraft.trim() || 'YouTube Music Jam' : current.roomName;
      const participantIndex = baseParticipants.findIndex((participant) => participant.userId === nextUserId);
      const nextParticipants =
        participantIndex >= 0
          ? baseParticipants.map((participant) =>
              participant.userId === nextUserId
                ? { ...participant, name: nextName, role: nextRole, connected: true, joinedAt: participant.joinedAt }
                : participant
            )
          : [
              ...baseParticipants,
              {
                userId: nextUserId,
                name: nextName,
                role: nextRole,
                connected: true,
                joinedAt: new Date().toISOString(),
              },
            ];

      return {
        ...current,
        roomId: nextRoomId,
        roomName: nextRoomName,
        hostId: nextHostId,
        participants: nextParticipants,
      };
    });
  }

  function updateRoomName(nextName: string) {
    setRoomNameDraft(nextName);
    if (!isCurrentUserHost) return;
    updateRoom((current) => ({
      ...current,
      roomName: nextName.trim() || 'YouTube Music Jam',
    }));
  }

  function expandSheet() {
    setIsCollapsed(false);
    const nextHeight = Math.max(lastOpenHeightRef.current, collapsedHeight + 40);
    setSheetTargetHeight(nextHeight);
    currentSheetHeightRef.current = nextHeight;
    Animated.spring(sheetHeight, {
      toValue: nextHeight,
      tension: 80,
      friction: 14,
      useNativeDriver: false,
    }).start();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="light" />
      <StatusBar translucent barStyle="light-content" backgroundColor="transparent" />

      <View style={styles.root}>
        <View style={styles.stage}>
          {Platform.OS === 'web' ? (
            <IFrame
              title="YouTube Music"
              src="https://music.youtube.com/"
              style={styles.webframe}
              allow="autoplay; encrypted-media; fullscreen"
            />
          ) : (
            <WebView
              source={{ uri: 'https://music.youtube.com/' }}
              style={styles.webview}
              javaScriptEnabled
              domStorageEnabled
              mediaPlaybackRequiresUserAction={false}
              startInLoadingState
              allowsInlineMediaPlayback
              originWhitelist={['https://music.youtube.com', 'https://www.youtube.com', 'https://youtube.com', 'about:blank']}
              onShouldStartLoadWithRequest={(request) => {
                const url = request.url;
                return (
                  url.startsWith('https://music.youtube.com') ||
                  url.startsWith('https://www.youtube.com') ||
                  url.startsWith('https://youtube.com') ||
                  url === 'about:blank'
                );
              }}
            />
          )}

          <View style={styles.topGlass} pointerEvents="none">
            <View style={styles.topPill}>
              <SvgXml xml={YAM_ICON_SVG} width={24} height={24} />
              <Text style={styles.topPillText}>{room.roomName}</Text>
              <View style={styles.liveDot} />
            </View>
          </View>

          <Animated.View style={[styles.bottomSheet, { height: sheetHeight }]} pointerEvents="box-none">
            <View style={styles.sheetChrome} pointerEvents="none" />
            {isCollapsed ? (
              <Pressable style={styles.collapsedDock} onPress={expandSheet}>
                <View style={styles.collapsedIconWrap}>
                  <SvgXml xml={YAM_ICON_SVG} width={58} height={58} />
                </View>
              </Pressable>
            ) : (
              <>
                <View style={styles.handleArea} {...panResponder.panHandlers}>
                  <View style={styles.handle} />
                </View>
                <ScrollView contentContainerStyle={[styles.sheetContent, isWidePanel && styles.sheetContentWide]} showsVerticalScrollIndicator={false}>
                  <Card title="방 정보">
                    <StatGrid
                      items={[
                        { label: 'Room', value: room.roomId },
                        { label: '방장', value: room.hostId === currentUserId ? '나' : room.hostId },
                      ]}
                    />
                    <View style={styles.compactFieldGroup}>
                      <Text style={styles.fieldLabel}>방 ID</Text>
                      <TextInput value={roomIdDraft} onChangeText={setRoomIdDraft} placeholder="public-room" placeholderTextColor="#64748b" style={styles.input} />
                    </View>
                    <View style={styles.actionRow}>
                      <PrimaryButton label="방 입장" onPress={joinRoom} />
                    </View>
                    <View style={styles.compactFieldGroup}>
                      <Text style={styles.fieldLabel}>방 이름</Text>
                      <TextInput
                        value={roomNameDraft}
                        onChangeText={updateRoomName}
                        editable={isCurrentUserHost}
                        placeholder="YouTube Music Jam"
                        placeholderTextColor="#64748b"
                        style={[styles.input, !isCurrentUserHost && styles.inputReadonly]}
                      />
                    </View>
                  </Card>

                  <Card title="참가자">
                    <View style={styles.participantList}>
                      {connectedParticipants.map((participant) => (
                        <View key={participant.userId} style={styles.participantChip}>
                          <View style={styles.participantDot} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.participantName}>
                              {participant.name} {participant.userId === room.hostId ? '(방장)' : ''}
                            </Text>
                            <Text style={styles.participantMeta}>
                              {participant.role === 'HOST' ? '방장' : '참가자'}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  </Card>
                </ScrollView>
              </>
            )}
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function Card(props: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{props.title}</Text>
      {props.children}
    </View>
  );
}

function StatGrid(props: { items: Array<{ label: string; value: string }> }) {
  return (
    <View style={styles.statGrid}>
      {props.items.map((item) => (
        <View key={item.label} style={styles.statCard}>
          <Text style={styles.statLabel}>{item.label}</Text>
          <Text style={styles.statValue} numberOfLines={1}>
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function PrimaryButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{props.label}</Text>
    </Pressable>
  );
}

function normalizeId(source: string) {
  return source
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 32);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: YAM_BG,
  },
  root: {
    flex: 1,
  },
  stage: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: YAM_BG,
  },
  webframe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    borderWidth: 0,
    backgroundColor: YAM_BG,
  },
  topGlass: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    alignItems: 'center',
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(9, 14, 27, 0.52)',
    borderColor: GLASS_STROKE,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    shadowColor: YAM_RED,
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    ...WEB_GLASS_BLUR,
  },
  topPillText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '700',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: '#22c55e',
  },
  bottomSheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 24,
    backgroundColor: GLASS_BG,
    borderWidth: 1,
    borderColor: GLASS_STROKE,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.46,
    shadowRadius: 34,
    shadowOffset: { width: 0, height: 18 },
    ...WEB_GLASS_BLUR,
  },
  sheetChrome: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
    backgroundColor: 'rgba(255, 255, 255, 0.055)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  handleArea: {
    paddingTop: 11,
    paddingBottom: 11,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    userSelect: 'none',
  },
  handle: {
    alignSelf: 'center',
    width: 72,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(148, 163, 184, 0.5)',
  },
  collapsedDock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collapsedIconWrap: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: GLASS_STROKE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetContent: {
    padding: 12,
    gap: 8,
    paddingBottom: 20,
  },
  sheetContentWide: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: GLASS_PANEL,
    borderColor: GLASS_STROKE_SOFT,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  cardTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '900',
  },
  compactFieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    color: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GLASS_STROKE_SOFT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  inputReadonly: {
    color: '#cbd5e1',
    opacity: 0.76,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryButton: {
    flex: 1,
    minWidth: 96,
    backgroundColor: YAM_RED,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff7ed',
    fontWeight: '900',
    fontSize: 13,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCard: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GLASS_STROKE_SOFT,
    padding: 10,
    gap: 4,
  },
  statLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  statValue: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '900',
  },
  participantList: {
    gap: 8,
  },
  participantChip: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GLASS_STROKE_SOFT,
    padding: 10,
  },
  participantDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#22c55e',
  },
  participantName: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '800',
  },
  participantMeta: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 2,
  },
});

export default App;

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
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

type QueueItem = {
  trackId: string;
  title: string;
  artist: string;
  durationSec: number;
  thumbnail: string;
  addedBy: string;
  addedAt: string;
};

type RoomState = {
  roomId: string;
  roomName: string;
  hostId: string;
  participants: Participant[];
  queue: QueueItem[];
  history: QueueItem[];
  currentTrack: QueueItem | null;
  playback: {
    playing: boolean;
    positionSec: number;
    updatedAt: number;
  };
  version: number;
};

const SAMPLE_TRACKS: QueueItem[] = [
  {
    trackId: 'ytm-001',
    title: 'Night Drive',
    artist: 'YAM Session',
    durationSec: 214,
    thumbnail: 'ND',
    addedBy: 'host',
    addedAt: '2026-06-23T08:00:00.000Z',
  },
  {
    trackId: 'ytm-002',
    title: 'Blue Neon',
    artist: 'Coffee Loop',
    durationSec: 186,
    thumbnail: 'BN',
    addedBy: 'host',
    addedAt: '2026-06-23T08:01:00.000Z',
  },
  {
    trackId: 'ytm-003',
    title: 'After Hours',
    artist: 'Midnight Tape',
    durationSec: 241,
    thumbnail: 'AH',
    addedBy: 'guest-01',
    addedAt: '2026-06-23T08:02:00.000Z',
  },
];

function createInitialRoom(): RoomState {
  const [currentTrack, ...queue] = SAMPLE_TRACKS;
  return {
    roomId: 'public-room',
    roomName: 'YouTube Music Jam',
    hostId: 'host',
    participants: [
      {
        userId: 'host',
        name: 'Hyunwoo',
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
    queue,
    history: [],
    currentTrack,
    playback: {
      playing: false,
      positionSec: 32,
      updatedAt: Date.now(),
    },
    version: 1,
  };
}

function App() {
  const [room, setRoom] = useState<RoomState>(() => createInitialRoom());
  const [role, setRole] = useState<Role>('HOST');
  const [nickname, setNickname] = useState('Hyunwoo');
  const [roomIdDraft, setRoomIdDraft] = useState('public-room');
  const [roomNameDraft, setRoomNameDraft] = useState('YouTube Music Jam');
  const [trackSeed, setTrackSeed] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const currentUserId = useMemo(() => normalizeId(nickname) || 'guest', [nickname]);
  const { height: windowHeight } = useWindowDimensions();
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

  const onlineCount = useMemo(
    () => room.participants.filter((participant) => participant.connected).length,
    [room.participants]
  );

  const remainingLabel = useMemo(() => {
    if (!room.currentTrack) return '대기 중';
    return `${formatTime(room.playback.positionSec)} / ${formatTime(room.currentTrack.durationSec)}`;
  }, [room.currentTrack, room.playback.positionSec]);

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
    const nextRoomName = roomNameDraft.trim() || 'YouTube Music Jam';
    const nextName = nickname.trim() || 'Guest';
    const nextUserId = currentUserId;

    updateRoom((current) => {
      const participantIndex = current.participants.findIndex((participant) => participant.userId === nextUserId);
      const nextParticipants =
        participantIndex >= 0
          ? current.participants.map((participant) =>
              participant.userId === nextUserId
                ? { ...participant, name: nextName, role, connected: true, joinedAt: participant.joinedAt }
                : participant
            )
          : [
              ...current.participants,
              {
                userId: nextUserId,
                name: nextName,
                role,
                connected: true,
                joinedAt: new Date().toISOString(),
              },
            ];

      return {
        ...current,
        roomId: nextRoomId,
        roomName: nextRoomName,
        hostId: role === 'HOST' ? nextUserId : current.hostId,
        participants: nextParticipants,
      };
    });
  }

  function togglePlay() {
    if (!room.currentTrack) return;
    updateRoom((current) => ({
      ...current,
      playback: {
        ...current.playback,
        playing: !current.playback.playing,
        updatedAt: Date.now(),
      },
    }));
  }

  function seekBy(delta: number) {
    if (!room.currentTrack) return;
    updateRoom((current) => {
      const nextPosition = Math.max(0, Math.min(current.currentTrack?.durationSec ?? 0, current.playback.positionSec + delta));
      return {
        ...current,
        playback: {
          ...current.playback,
          positionSec: nextPosition,
          updatedAt: Date.now(),
        },
      };
    });
  }

  function goNext() {
    updateRoom((current) => {
      if (!current.currentTrack) return current;
      const nextQueue = [...current.queue];
      const nextHistory = [...current.history, current.currentTrack];
      const nextCurrent = nextQueue.shift() ?? null;

      return {
        ...current,
        currentTrack: nextCurrent,
        queue: nextQueue,
        history: nextHistory,
        playback: {
          playing: Boolean(nextCurrent),
          positionSec: 0,
          updatedAt: Date.now(),
        },
      };
    });
  }

  function goPrev() {
    updateRoom((current) => {
      const previous = current.history[current.history.length - 1];
      if (!previous) return current;
      const nextHistory = current.history.slice(0, -1);
      const nextQueue = current.currentTrack ? [current.currentTrack, ...current.queue] : [...current.queue];
      return {
        ...current,
        currentTrack: previous,
        queue: nextQueue,
        history: nextHistory,
        playback: {
          playing: true,
          positionSec: 0,
          updatedAt: Date.now(),
        },
      };
    });
  }

  function addTrack() {
    const template = SAMPLE_TRACKS[trackSeed % SAMPLE_TRACKS.length];
    const nextTrack: QueueItem = {
      ...template,
      trackId: `${template.trackId}-${trackSeed + 1}`,
      title: `${template.title} ${trackSeed + 1}`,
      addedBy: role === 'HOST' ? 'host' : currentUserId,
      addedAt: new Date().toISOString(),
    };

    setTrackSeed((current) => current + 1);

    updateRoom((current) => {
      if (!current.currentTrack) {
        return {
          ...current,
          currentTrack: nextTrack,
          playback: {
            playing: true,
            positionSec: 0,
            updatedAt: Date.now(),
          },
        };
      }

      return {
        ...current,
        queue: [...current.queue, nextTrack],
      };
    });
  }

  function removeTrack(trackId: string) {
    updateRoom((current) => ({
      ...current,
      queue: current.queue.filter((item) => item.trackId !== trackId),
    }));
  }

  function moveTrack(fromIndex: number, direction: -1 | 1) {
    updateRoom((current) => {
      const nextQueue = [...current.queue];
      const targetIndex = fromIndex + direction;
      if (targetIndex < 0 || targetIndex >= nextQueue.length) return current;
      const [item] = nextQueue.splice(fromIndex, 1);
      nextQueue.splice(targetIndex, 0, item);
      return { ...current, queue: nextQueue };
    });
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
              <Text style={styles.topPillText}>YouTube Music 위에 Jam 오버레이</Text>
            </View>
          </View>

          <Animated.View style={[styles.bottomSheet, { height: sheetHeight }]} pointerEvents="box-none">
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
                <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
                  <View style={styles.heroRow}>
                    <View style={styles.logoMark}>
                      <SvgXml xml={YAM_ICON_SVG} width={42} height={42} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.kicker}>YAM MOBILE</Text>
                      <Text style={styles.heroTitle}>Jam Overlay</Text>
                      <Text style={styles.heroCopy}>
                        배경은 실제 YouTube Music, 아래는 방/큐/재생 제어 오버레이입니다.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.badgeRow}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{room.playback.playing ? '재생 중' : '일시정지'}</Text>
                    </View>
                    <View style={styles.badgeAlt}>
                      <Text style={styles.badgeTextAlt}>드래그 가능</Text>
                    </View>
                    <View style={styles.badgeAlt}>
                      <Text style={styles.badgeTextAlt}>{remainingLabel}</Text>
                    </View>
                  </View>

                  <Card title="방 연결">
                    <Field label="닉네임">
                      <TextInput value={nickname} onChangeText={setNickname} placeholder="닉네임" placeholderTextColor="#64748b" style={styles.input} />
                    </Field>
                    <Field label="방 ID">
                      <TextInput value={roomIdDraft} onChangeText={setRoomIdDraft} placeholder="public-room" placeholderTextColor="#64748b" style={styles.input} />
                    </Field>
                    <Field label="방 이름">
                      <TextInput value={roomNameDraft} onChangeText={setRoomNameDraft} placeholder="YouTube Music Jam" placeholderTextColor="#64748b" style={styles.input} />
                    </Field>
                    <View style={styles.roleRow}>
                      <ToggleButton active={role === 'HOST'} label="Host" onPress={() => setRole('HOST')} />
                      <ToggleButton active={role === 'PARTICIPANT'} label="Participant" onPress={() => setRole('PARTICIPANT')} />
                    </View>
                    <View style={styles.actionRow}>
                      <PrimaryButton label="방 입장" onPress={joinRoom} />
                      <SecondaryButton label="트랙 추가" onPress={addTrack} />
                    </View>
                  </Card>

                  <Card title="룸 상태">
                    <StatGrid
                      items={[
                        { label: 'Room', value: room.roomId },
                        { label: 'Host', value: room.hostId === currentUserId ? '나' : room.hostId },
                        { label: 'Online', value: `${onlineCount}명` },
                        { label: 'Version', value: String(room.version) },
                      ]}
                    />
                    <View style={styles.detailBlock}>
                      <Text style={styles.detailLabel}>현재 곡</Text>
                      <Text style={styles.trackTitle}>{room.currentTrack?.title || '대기 중'}</Text>
                      <Text style={styles.trackMeta}>
                        {room.currentTrack ? `${room.currentTrack.artist} · ${remainingLabel}` : '유튜브 뮤직 화면 위에서 큐가 관리됩니다'}
                      </Text>
                    </View>
                  </Card>

                  <Card title="재생 제어">
                    <View style={styles.actionRowWrap}>
                      <PrimaryButton label="Prev" onPress={goPrev} />
                      <PrimaryButton label={room.playback.playing ? 'Pause' : 'Play'} onPress={togglePlay} />
                      <PrimaryButton label="Next" onPress={goNext} />
                    </View>
                    <View style={styles.seekRow}>
                      <SecondaryButton label="-15s" onPress={() => seekBy(-15)} />
                      <SecondaryButton label="+15s" onPress={() => seekBy(15)} />
                    </View>
                  </Card>

                  <Card title={`참가자 · ${room.participants.length}`}>
                    <View style={styles.participantList}>
                      {room.participants.map((participant) => (
                        <View key={participant.userId} style={styles.participantChip}>
                          <View style={[styles.participantDot, participant.connected ? styles.participantDotOn : styles.participantDotOff]} />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.participantName}>
                              {participant.name} {participant.userId === room.hostId ? '(Host)' : ''}
                            </Text>
                            <Text style={styles.participantMeta}>
                              {participant.role === 'HOST' ? '방장' : '참가자'} · {participant.connected ? '온라인' : '오프라인'}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  </Card>

                  <Card title={`Queue · ${room.queue.length}`}>
                    {room.queue.length === 0 ? (
                      <EmptyState text="다음 곡이 없습니다. 트랙 추가 버튼으로 큐를 채워보세요." />
                    ) : (
                      <FlatList
                        data={room.queue}
                        keyExtractor={(item) => item.trackId}
                        scrollEnabled={false}
                        renderItem={({ item, index }) => (
                          <View style={styles.queueItem}>
                            <View style={styles.thumb}>
                              <Text style={styles.thumbText}>{item.thumbnail}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.queueTitle}>
                                {index + 1}. {item.title}
                              </Text>
                              <Text style={styles.queueMeta}>
                                {item.artist} · {formatTime(item.durationSec)}
                              </Text>
                            </View>
                            {role === 'HOST' ? (
                              <View style={styles.queueControls}>
                                <TinyButton label="↑" onPress={() => moveTrack(index, -1)} />
                                <TinyButton label="↓" onPress={() => moveTrack(index, 1)} />
                                <TinyButton label="삭제" onPress={() => removeTrack(item.trackId)} />
                              </View>
                            ) : null}
                          </View>
                        )}
                      />
                    )}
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

function Field(props: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{props.label}</Text>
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

function ToggleButton(props: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      style={({ pressed }) => [styles.toggleButton, props.active && styles.toggleButtonActive, pressed && styles.pressed]}
    >
      <Text style={[styles.toggleButtonText, props.active && styles.toggleButtonTextActive]}>{props.label}</Text>
    </Pressable>
  );
}

function PrimaryButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{props.label}</Text>
    </Pressable>
  );
}

function SecondaryButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{props.label}</Text>
    </Pressable>
  );
}

function TinyButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} style={({ pressed }) => [styles.tinyButton, pressed && styles.pressed]}>
      <Text style={styles.tinyButtonText}>{props.label}</Text>
    </Pressable>
  );
}

function EmptyState(props: { text: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>{props.text}</Text>
    </View>
  );
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.max(0, seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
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
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderColor: 'rgba(148, 163, 184, 0.22)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  topPillText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '700',
  },
  bottomSheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 28,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.18)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  handleArea: {
    paddingTop: 14,
    paddingBottom: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    userSelect: 'none',
    WebkitUserSelect: 'none',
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
    backgroundColor: YAM_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetContent: {
    padding: 14,
    gap: 12,
    paddingBottom: 20,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  logoMark: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: YAM_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkText: {
    color: '#fff7ed',
    fontSize: 24,
    fontWeight: '900',
  },
  kicker: {
    color: '#94a3b8',
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 4,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '900',
  },
  heroCopy: {
    color: '#cbd5e1',
    lineHeight: 20,
    fontSize: 13,
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderColor: 'rgba(34, 197, 94, 0.35)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  badgeAlt: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderColor: 'rgba(148, 163, 184, 0.22)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  badgeText: {
    color: '#dcfce7',
    fontSize: 12,
    fontWeight: '800',
  },
  badgeTextAlt: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    backgroundColor: 'rgba(9, 17, 31, 0.94)',
    borderColor: 'rgba(148, 163, 184, 0.14)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 14,
    gap: 12,
  },
  cardTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '900',
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.18)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  toggleButtonActive: {
    borderColor: 'rgba(255, 0, 35, 0.55)',
    backgroundColor: 'rgba(255, 0, 35, 0.16)',
  },
  toggleButtonText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '800',
  },
  toggleButtonTextActive: {
    color: '#fff7ed',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionRowWrap: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  primaryButton: {
    flex: 1,
    minWidth: 96,
    backgroundColor: YAM_RED,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff7ed',
    fontWeight: '900',
    fontSize: 14,
  },
  secondaryButton: {
    flex: 1,
    minWidth: 96,
    backgroundColor: '#0f172a',
    borderColor: 'rgba(148, 163, 184, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#e2e8f0',
    fontWeight: '800',
    fontSize: 14,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    padding: 12,
    gap: 6,
  },
  statLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  statValue: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '900',
  },
  detailBlock: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderColor: 'rgba(148, 163, 184, 0.1)',
    borderWidth: 1,
    gap: 6,
  },
  detailLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  trackTitle: {
    color: '#fff7ed',
    fontSize: 18,
    fontWeight: '900',
  },
  trackMeta: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 19,
  },
  participantList: {
    gap: 10,
  },
  participantChip: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    padding: 12,
  },
  participantDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  participantDotOn: {
    backgroundColor: '#22c55e',
  },
  participantDotOff: {
    backgroundColor: '#64748b',
  },
  participantName: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '800',
  },
  participantMeta: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  seekRow: {
    flexDirection: 'row',
    gap: 10,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    padding: 12,
    marginBottom: 10,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1d4ed8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: {
    color: '#eff6ff',
    fontWeight: '900',
    fontSize: 13,
  },
  queueTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '800',
  },
  queueMeta: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 4,
  },
  queueControls: {
    gap: 6,
  },
  tinyButton: {
    backgroundColor: '#111827',
    borderColor: 'rgba(148, 163, 184, 0.16)',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  tinyButtonText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '800',
  },
  emptyState: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    backgroundColor: '#0f172a',
    padding: 16,
  },
  emptyStateText: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 20,
  },
});

export default App;

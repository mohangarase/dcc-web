import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  Maximize2,
  Minimize2,
  LogOut,
  RefreshCw,
  Radio,
  Users,
  Volume2,
  VolumeX,
  AlertCircle,
  Wifi,
} from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { resolveSocketOrigin } from '../api/client';

const FALLBACK_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function LiveClassroomPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState('');
  const [error, setError] = useState('');

  // Joined live room state
  const [joinedSession, setJoinedSession] = useState(null);
  const [peerId, setPeerId] = useState('');
  const [connectionState, setConnectionState] = useState('idle');
  const [signalingMode, setSignalingMode] = useState('');
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasCameraStream, setHasCameraStream] = useState(false);
  const [hasScreenStream, setHasScreenStream] = useState(false);

  // Refs
  const stageRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const pcRef = useRef(null);
  const socketRef = useRef(null);
  const socketConnectedRef = useRef(false);
  const iceQueueRef = useRef([]);
  const streamsMapRef = useRef(new Map()); // streamId -> MediaStream
  const streamMetaRef = useRef({ cameraStreamId: '', screenStreamId: '' });
  const joinedSessionRef = useRef(null);
  const peerIdRef = useRef('');

  useEffect(() => {
    joinedSessionRef.current = joinedSession;
  }, [joinedSession]);

  useEffect(() => {
    peerIdRef.current = peerId;
  }, [peerId]);

  const fetchActiveSessions = useCallback(async () => {
    try {
      const data = await studentApi.getActiveLiveSessions();
      setSessions(data?.sessions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load live classes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveSessions();
    const refreshTimer = setInterval(() => {
      if (!joinedSessionRef.current) {
        fetchActiveSessions();
      }
    }, 10000);
    return () => clearInterval(refreshTimer);
  }, [fetchActiveSessions]);

  // Listen to fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const syncRenderedStreams = useCallback(() => {
    const meta = streamMetaRef.current || {};
    const streams = Array.from(streamsMapRef.current.values()).filter(
      (s) => s.getTracks().some((t) => t.readyState === 'live')
    );

    let camStream = null;
    let scrStream = null;

    if (meta.screenStreamId && streamsMapRef.current.has(meta.screenStreamId)) {
      const candidate = streamsMapRef.current.get(meta.screenStreamId);
      if (candidate.getVideoTracks().length > 0) scrStream = candidate;
    }

    if (meta.cameraStreamId && streamsMapRef.current.has(meta.cameraStreamId)) {
      camStream = streamsMapRef.current.get(meta.cameraStreamId);
    }

    // Fallback mapping when metadata IDs are absent
    if (!camStream && streams.length > 0) {
      camStream = streams.find((s) => s !== scrStream) || null;
    }
    if (!scrStream && joinedSessionRef.current?.screenShareEnabled && streams.length > 1) {
      scrStream = streams.find((s) => s !== camStream && s.getVideoTracks().length > 0) || null;
    }

    if (cameraVideoRef.current) {
      if (cameraVideoRef.current.srcObject !== camStream) {
        cameraVideoRef.current.srcObject = camStream;
        if (camStream) {
          cameraVideoRef.current.muted = speakerMuted;
          cameraVideoRef.current.play().catch(() => {
            if (cameraVideoRef.current) {
              cameraVideoRef.current.muted = true;
              setSpeakerMuted(true);
              setAutoplayBlocked(true);
              cameraVideoRef.current.play().catch(() => {});
            }
          });
        }
      }
    }

    if (screenVideoRef.current) {
      if (screenVideoRef.current.srcObject !== scrStream) {
        screenVideoRef.current.srcObject = scrStream;
        if (scrStream) {
          screenVideoRef.current.play().catch(() => {});
        }
      }
    }

    setHasCameraStream(Boolean(camStream && camStream.getVideoTracks().length > 0));
    setHasScreenStream(Boolean(scrStream && scrStream.getVideoTracks().length > 0));
  }, [speakerMuted]);

  const cleanupRoomResources = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('live:leave');
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    socketConnectedRef.current = false;

    if (pcRef.current) {
      try {
        pcRef.current.ontrack = null;
        pcRef.current.onicecandidate = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.close();
      } catch (_err) {
        // ignore
      }
      pcRef.current = null;
    }

    iceQueueRef.current = [];
    streamsMapRef.current.clear();
    streamMetaRef.current = { cameraStreamId: '', screenStreamId: '' };

    if (cameraVideoRef.current) cameraVideoRef.current.srcObject = null;
    if (screenVideoRef.current) screenVideoRef.current.srcObject = null;

    setHasCameraStream(false);
    setHasScreenStream(false);
    setConnectionState('idle');
    setSignalingMode('');
    setAutoplayBlocked(false);
  }, []);

  const handleLeaveSession = useCallback(
    async (notifyServer = true) => {
      const current = joinedSessionRef.current;
      const currentPeer = peerIdRef.current;
      cleanupRoomResources();
      setJoinedSession(null);
      setPeerId('');

      if (notifyServer && current?._id) {
        try {
          await studentApi.leaveLiveSession(current._id, { peerId: currentPeer });
        } catch (_err) {
          // ignore cleanup failure
        }
      }
      fetchActiveSessions();
    },
    [cleanupRoomResources, fetchActiveSessions]
  );

  // Leave cleanly on component unmount
  useEffect(() => {
    return () => {
      const current = joinedSessionRef.current;
      const currentPeer = peerIdRef.current;
      cleanupRoomResources();
      if (current?._id) {
        studentApi.leaveLiveSession(current._id, { peerId: currentPeer }).catch(() => {});
      }
    };
  }, [cleanupRoomResources]);

  const sendSignalToAdmin = useCallback(async (sessionId, currentPeerId, type, payload) => {
    if (socketRef.current && socketConnectedRef.current) {
      if (type === 'answer') {
        socketRef.current.emit('live:answer', { sessionId, sdp: payload.sdp });
        return;
      }
      if (type === 'ice-candidate') {
        socketRef.current.emit('live:ice-candidate', {
          sessionId,
          toPeerId: 'admin',
          candidate: payload.candidate,
        });
        return;
      }
    }

    await studentApi.sendLiveSignal(sessionId, {
      fromPeerId: currentPeerId,
      toPeerId: 'admin',
      type,
      payload,
    });
  }, []);

  const createStudentPeerConnection = useCallback(
    (sessionId, currentPeerId, iceServers) => {
      if (pcRef.current) {
        try {
          pcRef.current.close();
        } catch (_err) {
          // ignore
        }
      }

      const pc = new RTCPeerConnection({
        iceServers: Array.isArray(iceServers) && iceServers.length > 0 ? iceServers : FALLBACK_ICE_SERVERS,
      });
      pcRef.current = pc;

      pc.ontrack = (event) => {
        const stream = event.streams?.[0] || new MediaStream([event.track]);
        streamsMapRef.current.set(stream.id, stream);

        event.track.onended = () => {
          syncRenderedStreams();
        };
        event.track.onmute = () => {
          syncRenderedStreams();
        };
        event.track.onunmute = () => {
          syncRenderedStreams();
        };

        syncRenderedStreams();
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignalToAdmin(sessionId, currentPeerId, 'ice-candidate', {
            candidate: event.candidate,
          }).catch(() => {});
        }
      };

      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState);
      };

      return pc;
    },
    [sendSignalToAdmin, syncRenderedStreams]
  );

  const handleOfferFromAdmin = useCallback(
    async (sessionId, currentPeerId, iceServers, sdp, streamMeta) => {
      if (!sdp) return;
      if (streamMeta && typeof streamMeta === 'object') {
        streamMetaRef.current = {
          cameraStreamId: streamMeta.cameraStreamId || '',
          screenStreamId: streamMeta.screenStreamId || '',
        };
      }

      const pc = pcRef.current || createStudentPeerConnection(sessionId, currentPeerId, iceServers);

      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      while (iceQueueRef.current.length > 0) {
        const cand = iceQueueRef.current.shift();
        await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await sendSignalToAdmin(sessionId, currentPeerId, 'answer', {
        sdp: pc.localDescription,
      });

      syncRenderedStreams();
    },
    [createStudentPeerConnection, sendSignalToAdmin, syncRenderedStreams]
  );

  const handleIceFromAdmin = useCallback(async (candidate) => {
    if (!candidate) return;
    const pc = pcRef.current;
    if (pc && pc.remoteDescription && pc.remoteDescription.type) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
    } else {
      iceQueueRef.current.push(candidate);
    }
  }, []);

  async function handleJoinSession(session) {
    setError('');
    setJoiningId(session._id);

    try {
      const data = await studentApi.joinLiveSession(session._id);
      const joined = data.session;
      const assignedPeerId = data.peerId;
      const iceServers = data.iceServers || FALLBACK_ICE_SERVERS;

      streamMetaRef.current = joined.streamMeta || { cameraStreamId: '', screenStreamId: '' };
      setJoinedSession(joined);
      setPeerId(assignedPeerId);
      setConnectionState('connecting');

      createStudentPeerConnection(joined._id, assignedPeerId, iceServers);

      // Connect Socket.IO signaling (with automatic REST polling fallback)
      const token = localStorage.getItem('dcc_student_token');
      const socketOrigin = resolveSocketOrigin();
      const socket = io(`${socketOrigin}/live`, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 3,
        timeout: 5000,
      });
      socketRef.current = socket;

      socket.on('connect', () => {
        socketConnectedRef.current = true;
        setSignalingMode('Socket.IO WebRTC');
        socket.emit('live:join', { sessionId: joined._id, peerId: assignedPeerId });
      });

      socket.on('connect_error', () => {
        socketConnectedRef.current = false;
        setSignalingMode('REST Polling WebRTC');
      });

      socket.on('disconnect', () => {
        socketConnectedRef.current = false;
        setSignalingMode('REST Polling WebRTC');
      });

      socket.on('live:offer', ({ sdp, streamMeta }) => {
        handleOfferFromAdmin(joined._id, assignedPeerId, iceServers, sdp, streamMeta).catch((err) => {
          setError(`Stream negotiation failed: ${err.message}`);
        });
      });

      socket.on('live:ice-candidate', ({ candidate }) => {
        handleIceFromAdmin(candidate);
      });

      socket.on('live:media-state', (update) => {
        if (update.streamMeta) {
          streamMetaRef.current = update.streamMeta;
        }
        setJoinedSession((prev) => (prev ? { ...prev, ...update } : prev));
        syncRenderedStreams();
      });

      socket.on('live:session-ended', () => {
        setError('The instructor has ended this live session.');
        handleLeaveSession(false);
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to join live classroom');
      cleanupRoomResources();
    } finally {
      setJoiningId('');
    }
  }

  // REST polling fallback while inside a live session
  useEffect(() => {
    if (!joinedSession?._id || !peerId) return undefined;
    const sessionId = joinedSession._id;
    let cancelled = false;

    const timer = setInterval(async () => {
      if (cancelled) return;
      try {
        const res = await studentApi.pollLiveSignals(sessionId, peerId);
        if (cancelled) return;

        if (res.sessionStatus === 'ended') {
          setError('The instructor has ended this live session.');
          handleLeaveSession(false);
          return;
        }

        if (res.streamMeta) {
          streamMetaRef.current = res.streamMeta;
        }

        setJoinedSession((prev) =>
          prev
            ? {
                ...prev,
                webcamEnabled: res.webcamEnabled,
                micEnabled: res.micEnabled,
                screenShareEnabled: res.screenShareEnabled,
                streamMeta: res.streamMeta,
              }
            : prev
        );

        const signals = res.signals || [];
        for (const sig of signals) {
          if (sig.type === 'offer') {
            await handleOfferFromAdmin(
              sessionId,
              peerId,
              FALLBACK_ICE_SERVERS,
              sig.payload?.sdp,
              sig.payload?.streamMeta
            );
          } else if (sig.type === 'ice-candidate') {
            await handleIceFromAdmin(sig.payload?.candidate);
          }
        }
        syncRenderedStreams();
      } catch (_err) {
        // Ignore transient poll errors
      }
    }, 1500);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [
    joinedSession?._id,
    peerId,
    handleIceFromAdmin,
    handleLeaveSession,
    handleOfferFromAdmin,
    syncRenderedStreams,
  ]);

  function toggleSpeakerMute() {
    const next = !speakerMuted;
    setSpeakerMuted(next);
    setAutoplayBlocked(false);
    if (cameraVideoRef.current) {
      cameraVideoRef.current.muted = next;
      if (!next) {
        cameraVideoRef.current.play().catch(() => {});
      }
    }
  }

  async function toggleFullscreen() {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Live Classroom
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Watch live instructor webcam lectures and real-time PC screen demonstrations (view-only).
          </p>
        </div>

        {!joinedSession && (
          <button
            onClick={fetchActiveSessions}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Live Classes
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Viewer Room */}
      {joinedSession ? (
        <div
          ref={stageRef}
          className="rounded-3xl border border-slate-200 bg-slate-950 p-4 text-white shadow-xl sm:p-6 space-y-4"
        >
          {/* Room Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  <Radio className="h-3 w-3 animate-pulse" /> LIVE
                </span>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {connectionState === 'connected' ? 'Connected' : `Stream: ${connectionState}`}
                </span>
                {signalingMode && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-950 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                    <Wifi className="h-3 w-3" /> {signalingMode}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-white sm:text-xl">{joinedSession.title}</h2>
              <p className="text-xs text-slate-400">
                Instructor: {joinedSession.host?.fullName || 'DCC Instructor'} • View-only mode
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={toggleSpeakerMute}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  speakerMuted || autoplayBlocked
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {speakerMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {autoplayBlocked ? 'Click to Unmute' : speakerMuted ? 'Unmute Audio' : 'Audio ON'}
              </button>

              <button
                onClick={toggleFullscreen}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-4 w-4" /> Exit Fullscreen
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-4 w-4" /> Fullscreen
                  </>
                )}
              </button>

              <button
                onClick={() => handleLeaveSession(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                <LogOut className="h-4 w-4" /> Leave Class
              </button>
            </div>
          </div>

          {/* Video Streams Stage */}
          <div
            className={`grid gap-4 ${
              joinedSession.screenShareEnabled || hasScreenStream
                ? 'grid-cols-1 lg:grid-cols-3'
                : 'grid-cols-1'
            }`}
          >
            {/* PC Screen Share Stage (Primary large frame when active) */}
            {(joinedSession.screenShareEnabled || hasScreenStream) && (
              <div className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-indigo-500/40 bg-black aspect-video">
                <video
                  ref={screenVideoRef}
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
                {!hasScreenStream && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                    <Monitor className="h-10 w-10 mb-2 animate-pulse" />
                    <span className="text-xs">Loading Instructor PC Screen...</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/90 px-2.5 py-1 text-xs font-semibold text-white">
                  <Monitor className="h-3.5 w-3.5" /> PC Screen Share
                </span>
              </div>
            )}

            {/* Admin Webcam Stream */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-black aspect-video">
              <video
                ref={cameraVideoRef}
                autoPlay
                playsInline
                className={`h-full w-full object-cover ${
                  joinedSession.webcamEnabled && hasCameraStream ? '' : 'opacity-20'
                }`}
              />

              {(!joinedSession.webcamEnabled || !hasCameraStream) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 px-4 text-center">
                  <VideoOff className="h-10 w-10 mb-2" />
                  <span className="text-xs font-medium">
                    {joinedSession.webcamEnabled
                      ? 'Connecting to Instructor Webcam...'
                      : 'Instructor turned off webcam'}
                  </span>
                </div>
              )}

              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
                  <Video className="h-3.5 w-3.5" /> Instructor Camera
                </span>
              </div>

              <div className="absolute right-3 bottom-3 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                    joinedSession.micEnabled
                      ? 'bg-emerald-600/85 text-white'
                      : 'bg-rose-600/85 text-white'
                  }`}
                >
                  {joinedSession.micEnabled ? (
                    <>
                      <Mic className="h-3 w-3" /> Mic ON
                    </>
                  ) : (
                    <>
                      <MicOff className="h-3 w-3" /> Mic Muted
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Active Live Sessions List */
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Checking for live sessions...
            </div>
          ) : sessions.length === 0 ? (
            <div className="py-12 text-center space-y-5">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Video className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900">
                  No Live Classes Running Right Now
                </h3>
                <p className="mx-auto max-w-md text-sm text-slate-500">
                  As soon as your instructor starts a session from Dhakshita Computer Center, click
                  Refresh or wait a few seconds for the live class card to appear here.
                </p>
              </div>
              <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 pt-2 text-left sm:grid-cols-3">
                {[
                  ['1. Click Join', 'Join the active class card with one click.'],
                  ['2. Watch Live', 'See instructor webcam & PC practical screen clearly.'],
                  ['3. Controls', 'Use Audio ON/OFF, Fullscreen, or Leave anytime.'],
                ].map(([head, body]) => (
                  <div
                    key={head}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <p className="text-xs font-bold text-slate-900">{head}</p>
                    <p className="mt-1 text-xs text-slate-500">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {sessions.map((session) => (
                <div
                  key={session._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                        <Radio className="h-3 w-3 animate-pulse" /> LIVE NOW
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Users className="h-3.5 w-3.5" /> {session.connectedCount || 0} watching
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {session.title}
                    </h3>
                    {session.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {session.description}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      Instructor: {session.host?.fullName || 'DCC Instructor'} • Started{' '}
                      {new Date(session.startedAt).toLocaleTimeString()}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {session.webcamEnabled && (
                        <span className="inline-flex items-center gap-1">
                          <Video className="h-3.5 w-3.5 text-emerald-600" /> Cam
                        </span>
                      )}
                      {session.screenShareEnabled && (
                        <span className="inline-flex items-center gap-1">
                          <Monitor className="h-3.5 w-3.5 text-indigo-600" /> Screen
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleJoinSession(session)}
                      disabled={joiningId === session._id}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-brand-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition hover:scale-[1.02] disabled:opacity-60"
                    >
                      <Video className="h-4 w-4" />
                      {joiningId === session._id ? 'Joining...' : 'Join Live Class'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

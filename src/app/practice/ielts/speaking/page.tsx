"use client";

import { useState, useRef, useEffect, Suspense } from 'react';
import { Mic, Square, Sparkles, PhoneCall, PhoneOff, ShieldCheck, Send } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import AIAvatar from '@/components/AIAvatar';

export default function IeltsSpeakingPractice() {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [audioData, setAudioData] = useState<Uint8Array | null>(null);
    const [isAiSpeaking, setIsAiSpeaking] = useState(false);
    const [userVolume, setUserVolume] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);
    const [aiSubtitles, setAiSubtitles] = useState('');
    const [isRecording, setIsRecording] = useState(false);

    // Audio nodes
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
    const pcmBufferRef = useRef<Int16Array[]>([]);
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const isUserSpeakingRef = useRef(false);
    const isRecordingRef = useRef(false);

    // Playback scheduling
    const nextPlayTimeRef = useRef<number>(0);

    const handleConnect = async () => {
        setIsConnecting(true);
        setErrorMsg('');
        setAiSubtitles('');

        try {
            // Get API Key securely
            const tokenRes = await fetch('/api/gemini/get-token');
            const tokenData = await tokenRes.json();

            if (!tokenData.success) {
                throw new Error("Failed to get API key");
            }

            const key = tokenData.key;

            // Connect to Gemini Live API via WebSockets
            const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${key}`;
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = async () => {
                // Send Initial Setup Message configuring it as an examiner
                const setupMessage = {
                    setup: {
                        model: "models/gemini-2.5-flash-native-audio-latest",
                        systemInstruction: {
                            parts: [{
                                text: "You are an official IELTS examiner. Conduct a realistic IELTS Speaking Part 1 test. Ask one question at a time. Keep responses brief. Start by introducing yourself as John and asking for the candidate's name."
                            }]
                        },
                        generationConfig: {
                            responseModalities: ["AUDIO"]
                        }
                    }
                };
                ws.send(JSON.stringify(setupMessage));

                // Trigger Gemini to start speaking immediately after setup
                const initialTrigger = {
                    clientContent: {
                        turns: [{
                            role: "user",
                            parts: [{ text: "Hi John. I am ready to begin my IELTS Speaking test." }]
                        }],
                        turnComplete: true
                    }
                };
                ws.send(JSON.stringify(initialTrigger));

                // Start capturing microphone
                await startAudioCapture(ws);
                setIsConnected(true);
                setIsConnecting(false);
            };

            ws.onmessage = async (event) => {
                const textData = await (event.data.text ? event.data.text() : event.data);
                const response = JSON.parse(textData);

                // Add to logs
                setLogs(prev => [...prev.slice(-9), `Received: ${Object.keys(response)[0]}`]);

                if (response.serverContent?.modelTurn?.parts) {
                    const parts = response.serverContent.modelTurn.parts;
                    for (const part of parts) {
                        if (part.text) {
                            setLogs(prev => [...prev.slice(-9), `Text: ${part.text.substring(0, 30)}...`]);
                            setAiSubtitles(prev => prev + part.text);
                        }
                        if (part.inlineData && part.inlineData.mimeType.startsWith('audio/pcm')) {
                            setLogs(prev => [...prev.slice(-9), `Audio Chunk: ${part.inlineData.data.length} bytes`]);
                            const base64Audio = part.inlineData.data;
                            playAudioChunk(base64Audio);
                        }
                    }
                }

                if (response.serverContent?.turnComplete) {
                    setLogs(prev => [...prev.slice(-9), `--- AI Turn Complete ---`]);
                    setIsRecording(true);
                }
            };

            ws.onerror = (error) => {
                console.error("WebSocket Error:", error);
            };

            ws.onclose = (event) => {
                console.log(`WebSocket closed: ${event.code} - ${event.reason}`);
                if (event.code !== 1000) {
                    setErrorMsg(`Connection closed (${event.code}): ${event.reason || "Unknown error. Check console."}`);
                }
                handleDisconnect();
            };

        } catch (error: any) {
            console.error("Setup failed:", error);
            setErrorMsg(error.message);
            setIsConnecting(false);
        }
    };

    const startAudioCapture = async (ws: WebSocket) => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Микрофон недоступен. Браузер блокирует доступ к микрофону по HTTP, если это не localhost. Пожалуйста, откройте сайт через http://localhost:3000 или настройте HTTPS.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                sampleRate: 16000
            }
        });
        streamRef.current = stream;

        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioContextRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);

        // Use ScriptProcessorNode to capture raw PCM data (Deprecated but widely supported for raw extraction without AudioWorklet complexity)
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        scriptNodeRef.current = processor;

        processor.onaudioprocess = (e) => {
            if (ws.readyState === WebSocket.OPEN) {
                const inputData = e.inputBuffer.getChannelData(0);

                // Calculate raw volume to show UI feedback
                let sum = 0;
                for (let i = 0; i < inputData.length; i++) {
                    sum += Math.abs(inputData[i]);
                }
                const rawVolume = sum / inputData.length;

                if (rawVolume > 0.003) {
                    setUserVolume(rawVolume);
                } else {
                    setUserVolume(0);
                }

                const pcm16 = floatTo16BitPCM(inputData);
                pcmBufferRef.current.push(pcm16);
            }
        };

        // Connect through a zero-gain node to avoid feedback loop while keeping ScriptProcessor active
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0;

        source.connect(processor);
        processor.connect(gainNode);
        gainNode.connect(ctx.destination);
    };

    const playAudioChunk = async (base64Audio: string) => {
        if (!audioContextRef.current) return;
        const ctx = audioContextRef.current;

        // Decode base64 to binary
        const binaryString = window.atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        // Convert to Int16Array (16kHz PCM)
        const int16Array = new Int16Array(bytes.buffer);

        // Convert to Float32Array for AudioBuffer
        const float32Array = new Float32Array(int16Array.length);
        for (let i = 0; i < int16Array.length; i++) {
            float32Array[i] = int16Array[i] / 32768.0;
        }

        const audioBuffer = ctx.createBuffer(1, float32Array.length, 24000); // Server sends 24kHz PCM
        audioBuffer.getChannelData(0).set(float32Array);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;

        // Setup Analyser for lip-sync / UI visualization
        // Handle case where audio context was recreated but analyser is stale
        if (analyserRef.current && analyserRef.current.context !== ctx) {
            analyserRef.current.disconnect();
            analyserRef.current = null;
        }

        if (!analyserRef.current) {
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyser.connect(ctx.destination);
            analyserRef.current = analyser;
        }

        source.connect(analyserRef.current);

        // Schedule playback sequentially
        const currentTime = ctx.currentTime;
        if (nextPlayTimeRef.current < currentTime) {
            nextPlayTimeRef.current = currentTime;
        }
        source.start(nextPlayTimeRef.current);

        // Track speaking state
        source.onended = () => {
            if (ctx.currentTime >= nextPlayTimeRef.current - 0.1) {
                setIsAiSpeaking(false);
            }
        };
        setIsAiSpeaking(true);
        nextPlayTimeRef.current += audioBuffer.duration;
    };

    const handleDisconnect = () => {
        setIsConnected(false);
        setIsConnecting(false);

        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }

        if (scriptNodeRef.current) {
            scriptNodeRef.current.disconnect();
            scriptNodeRef.current = null;
        }

        if (analyserRef.current) {
            analyserRef.current.disconnect();
            analyserRef.current = null;
        }

        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }

        if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
        }

        setIsAiSpeaking(false);
    };

    const forceAiReply = () => {
        setIsRecording(false);
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {

            // 1. Calculate total length of all PCM chunks
            const totalLength = pcmBufferRef.current.reduce((acc, chunk) => acc + chunk.length, 0);
            const mergedPcm = new Int16Array(totalLength);

            // 2. Stitch them together
            let offset = 0;
            for (const chunk of pcmBufferRef.current) {
                mergedPcm.set(chunk, offset);
                offset += chunk.length;
            }

            // 3. Clear buffer
            pcmBufferRef.current = [];

            // 4. Send chunks to avoid WebSocket 1MB frame limit bounds
            const CHUNK_SIZE = 16000; // Sending 1s of 16kHz audio at a time (32KB)
            for (let i = 0; i < mergedPcm.length; i += CHUNK_SIZE) {
                const chunkPcm = mergedPcm.slice(i, i + CHUNK_SIZE);
                const base64Data = arrayBufferToBase64(chunkPcm.buffer);

                wsRef.current.send(JSON.stringify({
                    realtimeInput: {
                        mediaChunks: [{
                            mimeType: "audio/pcm;rate=16000",
                            data: base64Data
                        }]
                    }
                }));
            }

            // Give it a tiny tick to process the input before ending the turn
            setTimeout(() => {
                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                    wsRef.current.send(JSON.stringify({
                        clientContent: {
                            turns: [{
                                role: "user",
                                parts: [{ text: " " }]
                            }],
                            turnComplete: true
                        }
                    }));
                }
            }, 100);

            setLogs(prev => [...prev.slice(-9), `Sent: ${mergedPcm.length} PCM samples + Turn Complete`]);
        }
    };

    // Animation frame loop to get analyser data for Canvas
    useEffect(() => {
        let animationId: number;
        const updateAudioData = () => {
            if (analyserRef.current && isAiSpeaking) {
                const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                analyserRef.current.getByteFrequencyData(dataArray);
                setAudioData(dataArray);
            } else if (!isAiSpeaking) {
                setAudioData(null);
            }
            animationId = requestAnimationFrame(updateAudioData);
        };
        updateAudioData();
        return () => cancelAnimationFrame(animationId);
    }, [isAiSpeaking]);

    // Helpers
    const floatTo16BitPCM = (float32Array: Float32Array) => {
        const int16Array = new Int16Array(float32Array.length);
        for (let i = 0; i < float32Array.length; i++) {
            let s = Math.max(-1, Math.min(1, float32Array[i]));
            int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return int16Array;
    };

    const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000; // 32768
        for (let i = 0; i < bytes.length; i += chunkSize) {
            binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
        }
        return window.btoa(binary);
    };

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="h-16 border-b border-border bg-card px-4 lg:px-8 flex items-center justify-between shadow-sm z-20">
                <h1 className="font-bold text-xl flex items-center"><Mic className="w-5 h-5 mr-2 text-rose-500" /> IELTS Live Speaking </h1>
                <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-md border">
                    <ShieldCheck className="w-4 h-4 text-green-500" /> Live AI Session
                </div>
            </header>

            {/* Main UI */}
            <main className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full p-4 md:p-8 gap-8">

                {/* 3D AVATAR CANVAS */}
                <div className="flex-1 bg-gradient-to-b from-gray-900 to-black rounded-3xl overflow-hidden shadow-2xl relative border border-gray-800">
                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                        {isAiSpeaking ? (
                            <div className="flex items-center text-green-400 font-mono text-sm uppercase px-3 py-1 bg-green-500/10 rounded-full border border-green-500/30 w-fit">
                                <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div> AI Speaking
                            </div>
                        ) : isConnected ? (
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center text-blue-400 font-mono text-sm uppercase px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/30 w-fit">
                                    <Mic className="w-3 h-3 mr-2 animate-pulse" /> Listening to you...
                                </div>

                                {userVolume > 0 && (
                                    <div className="flex items-center w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-75"
                                            style={{ width: `${Math.min(userVolume * 500, 100)}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center text-gray-400 font-mono text-sm uppercase px-3 py-1 bg-gray-500/10 rounded-full border border-gray-500/30 w-fit">
                                Disconnected
                            </div>
                        )}
                    </div>

                    <Canvas camera={{ position: [0, 1.5, 4], fov: 45 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[0, 5, 5]} intensity={1} castShadow />
                        <Environment preset="city" />
                        <AIAvatar audioDataArray={audioData} isSpeaking={isAiSpeaking} />
                        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.1} minPolarAngle={Math.PI / 2 - 0.5} />
                    </Canvas>

                    {/* AI Subtitles Overlay */}
                    {aiSubtitles && (
                        <div className="absolute bottom-8 left-0 right-0 px-8 z-20 flex justify-center pointer-events-none">
                            <div className="bg-black/60 backdrop-blur-md px-6 py-4 rounded-2xl max-w-2xl text-center border border-white/10 shadow-2xl">
                                <p className="text-white text-lg font-medium leading-relaxed drop-shadow-md">
                                    {aiSubtitles.length > 150 ? "..." + aiSubtitles.slice(-150) : aiSubtitles}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* CONTROLS */}
                <div className="w-full md:w-[350px] flex flex-col gap-6">
                    <div className="bg-card border p-6 rounded-3xl shadow-sm">
                        <h2 className="text-xl font-bold mb-4">Examiner Details</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm border-b pb-2">
                                <span className="text-muted-foreground">Name:</span>
                                <span className="font-semibold">John (AI)</span>
                            </div>
                            <div className="flex justify-between items-center text-sm border-b pb-2">
                                <span className="text-muted-foreground">Focus:</span>
                                <span className="font-semibold text-rose-500">IELTS Part 1 & 2</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Latency:</span>
                                <span className="font-semibold">{isConnected ? '~300ms' : 'N/A'}</span>
                            </div>
                        </div>

                        {errorMsg && (
                            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 text-red-600 rounded-lg text-sm">
                                {errorMsg}
                            </div>
                        )}

                        <div className="mt-6 border-t pt-4">
                            <h3 className="text-xs font-bold text-muted-foreground uppercase mb-2">WebSocket Debug Logs</h3>
                            <div className="bg-black/80 rounded-lg border border-gray-800 p-3 h-40 overflow-y-auto w-full font-mono text-[10px] text-green-400 space-y-1">
                                {logs.length === 0 ? (
                                    <span className="text-gray-500">Waiting for connection...</span>
                                ) : (
                                    logs.map((log, i) => (
                                        <div key={i} className="border-b border-gray-800/50 pb-1">{log}</div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-card border p-8 flex-1 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <div className="mb-8">
                            <h3 className="font-bold text-2xl mb-2 flex items-center justify-center">
                                {isConnected ? "Live Session" : "Ready?"}
                            </h3>
                            <p className="text-muted-foreground text-sm">
                                {isConnected
                                    ? "Speak naturally. The examiner will reply in real-time."
                                    : "Connect to start an authentic mock speaking test."}
                            </p>
                        </div>

                        {isConnected ? (
                            <div className="flex gap-4">
                                <button
                                    onClick={forceAiReply}
                                    className="px-6 h-16 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white font-bold shadow-xl shadow-blue-500/30 transition-transform active:scale-95 gap-2"
                                >
                                    <Send className="w-5 h-5" /> Send Answer
                                </button>
                                <button
                                    onClick={handleDisconnect}
                                    className="w-16 h-16 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-red-500/30 transition-transform active:scale-95"
                                >
                                    <PhoneOff className="w-6 h-6" />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleConnect}
                                disabled={isConnecting}
                                className="w-20 h-20 bg-rose-500 hover:bg-rose-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-rose-500/30 transition-transform active:scale-95 disabled:opacity-50"
                            >
                                {isConnecting ? <Sparkles className="w-8 h-8 animate-spin" /> : <PhoneCall className="w-8 h-8" />}
                            </button>
                        )}
                    </div>
                </div>

            </main>
        </div>
    );
}


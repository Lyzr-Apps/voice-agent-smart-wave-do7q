'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { FiMic, FiMicOff, FiPhoneOff, FiClock, FiActivity, FiUsers, FiSettings, FiX } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import type { TranscriptEntry } from './types'

const VOICE_AGENT_ID = '69a1861d45fd585f880a903c'

interface VoiceConsoleProps {
  isAgentOnline: boolean
  onToggleAgent: (val: boolean) => void
}

export default function VoiceConsole({ isAgentOnline, onToggleAgent }: VoiceConsoleProps) {
  // Voice WebSocket refs
  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const nextPlayTimeRef = useRef<number>(0)

  // Voice state
  const [isCallActive, setIsCallActive] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [isThinking, setIsThinking] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const isMutedRef = useRef(false)
  const callTimerRef = useRef<NodeJS.Timeout | null>(null)
  const [detectedIntent, setDetectedIntent] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Config state
  const [schoolName, setSchoolName] = useState('SchoolConnect Academy')
  const [greetingMessage, setGreetingMessage] = useState('Hello, welcome to SchoolConnect Academy. How can I help you today?')
  const [escalationKeywords, setEscalationKeywords] = useState<string[]>(['emergency', 'urgent', 'principal', 'help'])
  const [newKeyword, setNewKeyword] = useState('')

  // Audio visualization
  const [audioLevel, setAudioLevel] = useState(0)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number | null>(null)

  const transcriptEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcript, isThinking])

  // Sync muted ref
  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCall()
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const startCall = useCallback(async () => {
    try {
      setIsConnecting(true)
      setErrorMessage(null)
      setTranscript([])
      setDetectedIntent(null)

      // 1. Start session
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: VOICE_AGENT_ID }),
      })
      const data = await res.json()
      const { wsUrl, audioConfig } = data
      const sampleRate = audioConfig?.sampleRate || 24000

      // 2. Get microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate, channelCount: 1 },
      })
      mediaStreamRef.current = stream

      // 3. Create AudioContext
      const audioContext = new AudioContext({ sampleRate })
      audioContextRef.current = audioContext
      nextPlayTimeRef.current = audioContext.currentTime

      // Set up analyser for visualization
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyserRef.current = analyser

      // 4. Connect WebSocket
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setIsCallActive(true)
        setIsConnecting(false)

        // Start call timer
        const startTime = Date.now()
        callTimerRef.current = setInterval(() => {
          setCallDuration(Math.floor((Date.now() - startTime) / 1000))
        }, 1000)

        // Set up audio capture
        const source = audioContext.createMediaStreamSource(stream)
        const processor = audioContext.createScriptProcessor(4096, 1, 1)
        processorRef.current = processor

        // Connect source to analyser for visualization
        source.connect(analyser)

        // IMPORTANT: Connect to silent gain node, NOT destination
        const silentGain = audioContext.createGain()
        silentGain.gain.value = 0
        silentGain.connect(audioContext.destination)

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return
          if (isMutedRef.current) return

          const inputData = e.inputBuffer.getChannelData(0)
          const pcm16 = new Int16Array(inputData.length)
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]))
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
          }
          const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
          ws.send(JSON.stringify({ type: 'audio', audio: base64, sampleRate }))
        }

        source.connect(processor)
        processor.connect(silentGain)

        // Start audio level animation
        const updateLevel = () => {
          if (!analyserRef.current) return
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
          analyserRef.current.getByteFrequencyData(dataArray)
          const avg = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length
          setAudioLevel(avg / 255)
          animFrameRef.current = requestAnimationFrame(updateLevel)
        }
        updateLevel()
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)

          if (msg.type === 'audio' && msg.audio) {
            // Decode and play audio
            const binaryStr = atob(msg.audio)
            const bytes = new Uint8Array(binaryStr.length)
            for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i)
            const pcm16 = new Int16Array(bytes.buffer)
            const float32 = new Float32Array(pcm16.length)
            for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 0x8000

            const buffer = audioContext.createBuffer(1, float32.length, sampleRate)
            buffer.copyToChannel(float32, 0)
            const sourceNode = audioContext.createBufferSource()
            sourceNode.buffer = buffer
            sourceNode.connect(audioContext.destination)

            // Queue playback to avoid overlapping
            const now = audioContext.currentTime
            const startTime = Math.max(now, nextPlayTimeRef.current)
            sourceNode.start(startTime)
            nextPlayTimeRef.current = startTime + buffer.duration

            setIsThinking(false)
          } else if (msg.type === 'transcript') {
            const text = msg.text || msg.content || ''
            const role = msg.role || 'assistant'
            setTranscript((prev) => [
              ...prev,
              {
                role,
                text,
                timestamp: new Date().toLocaleTimeString(),
              },
            ])
            setIsThinking(false)

            // Detect intent from transcript
            const lower = text.toLowerCase()
            if (lower.includes('admission') || lower.includes('enroll')) {
              setDetectedIntent('Admissions')
            } else if (lower.includes('attendance') || lower.includes('absent')) {
              setDetectedIntent('Attendance')
            } else if (lower.includes('fee') || lower.includes('payment') || lower.includes('tuition')) {
              setDetectedIntent('Fees')
            } else if (lower.includes('grade') || lower.includes('progress') || lower.includes('score')) {
              setDetectedIntent('Progress')
            } else if (lower.includes('emergency') || lower.includes('urgent')) {
              setDetectedIntent('Emergency')
            }
          } else if (msg.type === 'thinking') {
            setIsThinking(true)
          } else if (msg.type === 'clear') {
            // Agent interrupted, reset playback queue
            nextPlayTimeRef.current = audioContextRef.current?.currentTime ?? 0
          } else if (msg.type === 'error') {
            setErrorMessage(msg.message || msg.error || 'Voice error occurred')
          }
        } catch {
          // Ignore parse errors for binary frames
        }
      }

      ws.onerror = () => {
        setIsConnecting(false)
        setErrorMessage('Connection error. Please try again.')
        stopCall()
      }

      ws.onclose = () => {
        setIsCallActive(false)
        setIsConnecting(false)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to start call'
      setErrorMessage(message)
      setIsConnecting(false)
      stopCall()
    }
  }, [])

  const stopCall = useCallback(() => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current)
      callTimerRef.current = null
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop())
      mediaStreamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    analyserRef.current = null
    setIsCallActive(false)
    setCallDuration(0)
    setAudioLevel(0)
    nextPlayTimeRef.current = 0
  }, [])

  const toggleMute = () => {
    setIsMuted((prev) => !prev)
  }

  const addKeyword = () => {
    const trimmed = newKeyword.trim().toLowerCase()
    if (trimmed && !escalationKeywords.includes(trimmed)) {
      setEscalationKeywords((prev) => [...prev, trimmed])
      setNewKeyword('')
    }
  }

  const removeKeyword = (keyword: string) => {
    setEscalationKeywords((prev) => prev.filter((k) => k !== keyword))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Voice Console</h2>
          <p className="text-sm text-muted-foreground mt-1">Monitor and interact with the voice agent</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="agent-toggle" className="text-sm font-medium">
              {isAgentOnline ? 'Deactivate Agent' : 'Activate Agent'}
            </Label>
            <Switch id="agent-toggle" checked={isAgentOnline} onCheckedChange={onToggleAgent} />
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</p>
                <p className={`text-lg font-semibold mt-1 ${isAgentOnline ? 'text-emerald-600' : 'text-gray-400'}`}>
                  {isAgentOnline ? 'Online' : 'Offline'}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAgentOnline ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                <FiActivity className={`w-5 h-5 ${isAgentOnline ? 'text-emerald-600' : 'text-gray-400'}`} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Calls Today</p>
                <p className="text-lg font-semibold mt-1 text-foreground">12</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <FiUsers className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Avg Duration</p>
                <p className="text-lg font-semibold mt-1 text-foreground">3m 24s</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <FiClock className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Call Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Call Controls */}
        <div className="lg:col-span-2">
          <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm h-full">
            <CardContent className="pt-6 pb-6 px-6 flex flex-col items-center justify-center h-full space-y-6">
              {/* Microphone Button with pulse animation */}
              <div className="relative">
                {/* Pulsing rings when active */}
                {isCallActive && (
                  <>
                    <div
                      className="absolute inset-0 rounded-full bg-primary/20 animate-ping"
                      style={{ animationDuration: '2s' }}
                    />
                    <div
                      className="absolute -inset-3 rounded-full border-2 border-primary/30 animate-pulse"
                      style={{ animationDuration: '1.5s' }}
                    />
                    <div
                      className="absolute -inset-6 rounded-full border border-primary/15 animate-pulse"
                      style={{ animationDuration: '2s' }}
                    />
                  </>
                )}

                {/* Audio level ring */}
                {isCallActive && (
                  <div
                    className="absolute rounded-full border-4 border-primary/40 transition-all duration-100"
                    style={{
                      inset: `${-8 - audioLevel * 20}px`,
                      opacity: 0.3 + audioLevel * 0.7,
                    }}
                  />
                )}

                <button
                  onClick={isCallActive ? stopCall : startCall}
                  disabled={isConnecting || !isAgentOnline}
                  className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${isCallActive ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30' : isConnecting ? 'bg-amber-500 shadow-amber-500/30' : 'bg-primary hover:bg-primary/90 shadow-primary/30'} ${!isAgentOnline && !isCallActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isConnecting ? (
                    <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  ) : isCallActive ? (
                    <FiPhoneOff className="w-8 h-8 text-white" />
                  ) : (
                    <FiMic className="w-8 h-8 text-white" />
                  )}
                </button>
              </div>

              {/* Call Status */}
              <div className="text-center space-y-2">
                <p className="text-sm font-medium text-foreground">
                  {isConnecting ? 'Connecting...' : isCallActive ? 'Call Active' : 'Ready to Call'}
                </p>
                {isCallActive && (
                  <p className="text-2xl font-semibold text-foreground tabular-nums">
                    {formatDuration(callDuration)}
                  </p>
                )}
                {!isCallActive && !isConnecting && (
                  <p className="text-xs text-muted-foreground">
                    {isAgentOnline ? 'Click to start a voice call' : 'Activate agent to start calls'}
                  </p>
                )}
              </div>

              {/* Mute & Intent */}
              {isCallActive && (
                <div className="flex flex-col items-center gap-3 w-full">
                  <Button
                    variant={isMuted ? 'destructive' : 'outline'}
                    size="sm"
                    onClick={toggleMute}
                    className="gap-2"
                  >
                    {isMuted ? <FiMicOff className="w-4 h-4" /> : <FiMic className="w-4 h-4" />}
                    {isMuted ? 'Unmute' : 'Mute'}
                  </Button>

                  {detectedIntent && (
                    <Badge variant="secondary" className="text-xs">
                      Intent: {detectedIntent}
                    </Badge>
                  )}
                </div>
              )}

              {/* Error Message */}
              {errorMessage && (
                <div className="w-full p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm text-center">
                  {errorMessage}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Live Transcript */}
        <div className="lg:col-span-3">
          <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <FiActivity className="w-4 h-4 text-primary" />
                Live Transcript
                {isCallActive && (
                  <span className="flex items-center gap-1.5 ml-auto">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-normal text-muted-foreground">Live</span>
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[320px] pr-2">
                {transcript.length === 0 && !isThinking ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <FiMic className="w-10 h-10 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">
                      {isCallActive ? 'Listening... Start speaking.' : 'Start a call to see the transcript here.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transcript.map((entry, i) => (
                      <div
                        key={i}
                        className={`flex gap-3 ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${entry.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-secondary text-secondary-foreground rounded-bl-sm'}`}
                        >
                          <p>{entry.text}</p>
                          <p className={`text-[10px] mt-1 ${entry.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                            {entry.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                    {isThinking && (
                      <div className="flex justify-start">
                        <div className="bg-secondary rounded-xl rounded-bl-sm px-4 py-3">
                          <div className="flex gap-1.5">
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={transcriptEndRef} />
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Config */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FiSettings className="w-4 h-4 text-primary" />
            Quick Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* School Name */}
            <div className="space-y-2">
              <Label htmlFor="school-name" className="text-sm font-medium">School Name</Label>
              <Input
                id="school-name"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Enter school name"
              />
            </div>

            {/* Greeting Message */}
            <div className="space-y-2">
              <Label htmlFor="greeting" className="text-sm font-medium">Greeting Message</Label>
              <Textarea
                id="greeting"
                value={greetingMessage}
                onChange={(e) => setGreetingMessage(e.target.value)}
                placeholder="Enter greeting message"
                rows={3}
              />
            </div>

            {/* Escalation Keywords */}
            <div className="space-y-2 md:col-span-2">
              <Label className="text-sm font-medium">Escalation Keywords</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {escalationKeywords.map((kw) => (
                  <Badge key={kw} variant="secondary" className="gap-1.5 py-1 px-3">
                    {kw}
                    <button onClick={() => removeKeyword(kw)} className="ml-1 hover:text-destructive transition-colors">
                      <FiX className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="Add keyword..."
                  className="max-w-xs"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addKeyword()
                    }
                  }}
                />
                <Button variant="outline" size="sm" onClick={addKeyword} disabled={!newKeyword.trim()}>
                  Add
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

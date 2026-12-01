'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { appToast } from '@/components/ui/toast';
import { Volume2, Mic, Square } from 'lucide-react';

export default function S1PhoneticMirrorAndAreaLab() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const lastBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (lastBlobUrlRef.current) {
        URL.revokeObjectURL(lastBlobUrlRef.current);
        lastBlobUrlRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const drills = [
    {
      phoneme: 'F Sound (vs "P" / ফ)',
      trap: 'I pripar a kup of kopee with my klose prends.',
      model: 'I prefer a cup of coffee with my close friends.',
      articulation: 'Rest upper front teeth gently on lower lip; blow air continuously.',
    },
    {
      phoneme: 'V Sound (vs "BH" / ভ)',
      trap: 'I am bhery fond of trabeling to barious bibrant cities.',
      model: 'I am very fond of traveling to various vibrant cities.',
      articulation: 'Upper teeth on lower lip + vocal cord vibration.',
    },
    {
      phoneme: 'Z Sound (vs "J" / জ)',
      trap: 'The rejult of that reajon is jero.',
      model: 'The result of that reason is zero.',
      articulation: 'Tongue tip buzzing gently behind upper teeth.',
    },
  ];

  const speakModel = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  };

  const toggleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (lastBlobUrlRef.current) {
          URL.revokeObjectURL(lastBlobUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(blob);
        lastBlobUrlRef.current = nextUrl;
        setRecordedUrl(nextUrl);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      appToast.error(
        'Microphone Access Required',
        'Please allow microphone access in your browser to compare your pronunciation.'
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        {drills.map((d) => (
          <div
            key={d.phoneme}
            className="p-4 rounded-xl border border-border bg-surface space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <Badge variant="info" className="font-mono">
                Target Sound: {d.phoneme}
              </Badge>
              <button
                type="button"
                onClick={() => speakModel(d.model)}
                className="inline-flex items-center gap-1.5 text-foreground font-medium hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Hear Band 9 Model
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300">
                <span className="font-semibold block mb-0.5">Bangla L1 Trap:</span>
                &ldquo;{d.trap}&rdquo;
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                <span className="font-semibold block mb-0.5">Band 9 Target:</span>
                &ldquo;{d.model}&rdquo;
              </div>
            </div>
            <p className="text-muted-foreground italic">{d.articulation}</p>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl border border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'default'}
            size="default"
            onClick={toggleRecord}
            className={isRecording ? 'animate-pulse' : undefined}
          >
            {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecording ? 'Stop Recording' : 'Record Pronunciation'}</span>
          </Button>
          <span className="text-xs text-muted-foreground">
            Read the 3 green Band 9 target sentences aloud
          </span>
        </div>

        {recordedUrl && <audio controls src={recordedUrl} className="h-8 w-full sm:w-60" />}
      </div>
    </div>
  );
}

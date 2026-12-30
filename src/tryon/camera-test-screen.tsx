import { Skia } from '@shopify/react-native-skia';
import * as Device from 'expo-device';
import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';
import { useTensorflowModel } from 'react-native-fast-tflite';
import {
  CommonResolutions,
  useCameraDevice,
  useCameraPermission,
  type Frame,
} from 'react-native-vision-camera';
import { useResizer } from 'react-native-vision-camera-resizer';
import { SkiaCamera, type SkiaCameraProps } from 'react-native-vision-camera-skia';
import { scheduleOnRN } from 'react-native-worklets';

import handModel from '@/assets/models/hand_landmarks_detector.tflite';
import { colors, radius, space } from '@/shared/theme';
import { Body, Button, Card, Loading, Screen } from '@/shared/ui';

import { modelPointToFrame } from './frame-geometry';
import { summarise, type FrameSample, type RunSummary } from './run-stats';

/*
 * Phase 0 technical test: do the camera, a TFLite model and Skia run together on one frame?
 * It uses MediaPipe's hand model, which finds finger joints. It is not nail detection.
 */
const MODEL_SIZE = 224;
const POINTS = 21;
const FINGERTIPS = [4, 8, 12, 16, 20];
const MIN_HAND_SCORE = 0.5;
const RUN_MS = 5 * 60 * 1000;

const jointPaint = Skia.Paint();
jointPaint.setColor(Skia.Color('#FFFFFF'));
const tipPaint = Skia.Paint();
tipPaint.setColor(Skia.Color('#E0457B'));

type Run = { startedAt: number; endedAt: number | null };

export function CameraTestScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  return (
    <Screen title={t('cameraTest.title')}>
      <Body tone="muted">{t('cameraTest.help')}</Body>
      {hasPermission ? (
        <CameraTest />
      ) : (
        <Card>
          <Body>{t('cameraTest.permission')}</Body>
          <Button
            label={t(canRequestPermission ? 'cameraTest.allow' : 'cameraTest.openSettings')}
            onPress={() => void (canRequestPermission ? requestPermission() : Linking.openSettings())}
          />
        </Card>
      )}
      <Button label={t('common.back')} kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

function CameraTest() {
  useKeepAwake();
  const { t } = useTranslation();
  const device = useCameraDevice('back');
  const loadedModel = useTensorflowModel(handModel, []);
  const loadedResizer = useResizer({
    width: MODEL_SIZE,
    height: MODEL_SIZE,
    channelOrder: 'rgb',
    dataType: 'float32',
    scaleMode: 'cover',
    pixelLayout: 'interleaved',
  });
  const model = loadedModel.model;
  const resizer = loadedResizer.resizer;

  const samples = useRef<FrameSample[]>([]);
  const errorCount = useRef(0);
  const run = useRef<Run | null>(null);
  const [view, setView] = useState<{
    state: 'idle' | 'running' | 'finished' | 'stoppedEarly';
    summary: RunSummary | null;
    errors: number;
    lastError: string | null;
  }>({ state: 'idle', summary: null, errors: 0, lastError: null });

  const onSample = useCallback((workMs: number, handFound: boolean) => {
    if (run.current && run.current.endedAt === null) {
      samples.current.push({ at: Date.now(), workMs, handFound });
    }
  }, []);

  const onProblem = useCallback((message: string) => {
    errorCount.current += 1;
    setView((v) => ({ ...v, errors: errorCount.current, lastError: message }));
  }, []);

  const refresh = useCallback((end: boolean) => {
    const current = run.current;
    if (!current || current.endedAt !== null) return;
    const now = Date.now();
    const complete = now - current.startedAt >= RUN_MS;
    if (end || complete) current.endedAt = now;
    setView((v) => ({
      ...v,
      state: complete ? 'finished' : end ? 'stoppedEarly' : 'running',
      summary: summarise(samples.current, current.startedAt, now),
      errors: errorCount.current,
    }));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => refresh(false), 1000);
    return () => clearInterval(timer);
  }, [refresh]);

  const start = () => {
    samples.current = [];
    errorCount.current = 0;
    run.current = { startedAt: Date.now(), endedAt: null };
    setView({ state: 'running', summary: null, errors: 0, lastError: null });
  };

  const onFrame = useCallback<SkiaCameraProps['onFrame']>(
    (frame: Frame, render) => {
      'worklet';
      const began = performance.now();
      let points: Float32Array | null = null;
      try {
        if (model != null && resizer != null) {
          const input = resizer.resize(frame);
          try {
            // Outputs: 0 = 21 points (x, y, z in model pixels), 1 = hand score from 0 to 1.
            const outputs = model.runSync([input.getPixelBuffer()]);
            const score = outputs[1] ? (new Float32Array(outputs[1])[0] ?? 0) : 0;
            if (outputs[0] && score >= MIN_HAND_SCORE) points = new Float32Array(outputs[0]);
          } finally {
            input.dispose();
          }
        }
      } catch (e) {
        scheduleOnRN(onProblem, String(e));
      }
      try {
        const shape = {
          width: frame.width,
          height: frame.height,
          orientation: frame.orientation,
          isMirrored: frame.isMirrored,
        };
        const dot = Math.min(frame.width, frame.height) / 90;
        // Dots are drawn on the same frame the model read, so they cannot lag behind the hand.
        render(({ canvas, frameTexture }) => {
          canvas.drawImage(frameTexture, 0, 0);
          if (points === null) return;
          for (let i = 0; i < POINTS; i++) {
            const p = modelPointToFrame(
              (points[i * 3] ?? 0) / MODEL_SIZE,
              (points[i * 3 + 1] ?? 0) / MODEL_SIZE,
              shape,
            );
            const tip = FINGERTIPS.includes(i);
            canvas.drawCircle(p.x, p.y, tip ? dot * 1.6 : dot, tip ? tipPaint : jointPaint);
          }
        });
        if (model != null && resizer != null) {
          scheduleOnRN(onSample, performance.now() - began, points !== null);
        }
      } catch (e) {
        scheduleOnRN(onProblem, String(e));
      } finally {
        frame.dispose();
      }
    },
    [model, resizer, onProblem, onSample],
  );

  const setupError =
    loadedModel.state === 'error'
      ? loadedModel.error.message
      : loadedResizer.state === 'error'
        ? loadedResizer.error.message
        : null;

  if (setupError) return <Body tone="error">{setupError}</Body>;
  if (!device) return <Body tone="error">{t('cameraTest.noCamera')}</Body>;
  if (!model || !resizer) return <Loading />;

  const { state, summary, errors, lastError } = view;
  const rows: [string, string][] = summary
    ? [
        [t('cameraTest.time'), t('cameraTest.seconds', { value: Math.round(summary.seconds) })],
        [t('cameraTest.averageSpeed'), t('cameraTest.fps', { value: summary.averageFps.toFixed(1) })],
        ...(summary.slowestFps === null
          ? []
          : [
              [
                t('cameraTest.slowestSpeed'),
                t('cameraTest.fps', { value: summary.slowestFps.toFixed(1) }),
              ] as [string, string],
            ]),
        [t('cameraTest.typicalWork'), t('cameraTest.ms', { value: summary.medianWorkMs.toFixed(1) })],
        [t('cameraTest.slowWork'), t('cameraTest.ms', { value: summary.p95WorkMs.toFixed(1) })],
        [t('cameraTest.handFound'), t('cameraTest.percent', { value: Math.round(summary.handFoundPercent) })],
        [t('cameraTest.errors'), String(errors)],
      ]
    : [];

  const share = () => {
    const phone = `${Device.modelName ?? '?'}, ${Device.osName ?? '?'} ${Device.osVersion ?? '?'}`;
    const build = __DEV__ ? 'development build (slower)' : 'release build';
    const lines = rows.map(([label, value]) => `${label}: ${value}`);
    void Share.share({ message: [phone, build, state, ...lines, lastError ?? ''].join('\n') });
  };

  return (
    <>
      <View style={styles.camera}>
        <SkiaCamera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive
          targetResolution={CommonResolutions.HD_4_3}
          constraints={[{ fps: 30 }]}
          onFrame={onFrame}
          onError={(e) => onProblem(e.message)}
        />
      </View>
      <Button
        label={t(state === 'running' ? 'cameraTest.stop' : 'cameraTest.start')}
        onPress={state === 'running' ? () => refresh(true) : start}
      />
      {rows.length > 0 && state !== 'idle' ? (
        <Card>
          <Text style={styles.state}>{t(`cameraTest.${state}`)}</Text>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
          {state === 'running' ? null : <Button label={t('cameraTest.share')} kind="secondary" onPress={share} />}
        </Card>
      ) : null}
      {lastError ? <Body tone="error">{lastError}</Body> : null}
    </>
  );
}

const styles = StyleSheet.create({
  // Square, so the screen shows exactly the part of the picture the model reads.
  camera: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.text,
  },
  state: { fontSize: 18, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  label: { flex: 1, fontSize: 15, color: colors.muted },
  value: { fontSize: 15, fontWeight: '600', color: colors.text },
});

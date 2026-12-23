import { DeviceMotion, Pedometer } from 'expo-sensors';
import { AppState } from 'react-native';
import { watchSteps } from './steps';

jest.mock('expo-sensors', () => ({ DeviceMotion: { setUpdateInterval: jest.fn(), addListener: jest.fn() }, Pedometer: { watchStepCount: jest.fn() } }));

const off = { remove: jest.fn() };
let move: (m: unknown) => void;
let phone: (r: { steps: number }) => void;
let app: (state: string) => void;
let time = 0;
/** Flach gehaltenes Handy, 50 Messungen je Sekunde, die Uhr läuft mit */
const go = (seconds: number, strength: number) => {
  for (let i = 0; i < seconds * 50; i++) {
    time += 0.02;
    const z = strength * Math.sin(2 * Math.PI * 1.8 * time);
    move({ acceleration: { x: 0, y: 0, z, timestamp: time }, accelerationIncludingGravity: { x: 0, y: 0, z: z - 9.81, timestamp: time }, rotationRate: { alpha: 10, beta: 10, gamma: 10 } });
    jest.advanceTimersByTime(20);
  }
};

let sum = 0;
let stop: () => void;
beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  (DeviceMotion.addListener as jest.Mock).mockImplementation((l) => { move = l; return off; });
  (Pedometer.watchStepCount as jest.Mock).mockImplementation((l) => { phone = l; return off; });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, l) => { app = l as (state: string) => void; return off; });
  AppState.currentState = 'active';
  time = 0;
  sum = 0;
  stop = watchSteps((n) => { sum += n; });
});
afterEach(() => { stop(); jest.useRealTimers(); jest.restoreAllMocks(); });

test('zählt live mit und schreibt am Ende das Protokoll', () => {
  go(1.2, 3);
  expect(sum).toBeGreaterThanOrEqual(1);
  go(8.8, 3);
  expect(Math.abs(sum - 18)).toBeLessThanOrEqual(1);
  stop();
  expect((console.log as jest.Mock).mock.calls[0][0]).toMatch(/^SCHRITTE live 1[789], iPhone 0, 50 Messungen\/s/);
});

test('was live fehlt, kommt vom iPhone, und nichts doppelt', () => {
  go(10, 3);
  const live = sum;
  phone({ steps: live - 5 });
  phone({ steps: live + 1 });
  expect(sum).toBe(live);
  phone({ steps: live + 20 });
  phone({ steps: live + 20 });
  expect(sum).toBe(live + 20);
});

test('Schritte aus der Tasche kommen hier nicht noch einmal dazu', () => {
  go(5, 3);
  const live = sum;
  AppState.currentState = 'background';
  phone({ steps: 200 });
  AppState.currentState = 'active';
  app('active');
  phone({ steps: 300 });
  expect(sum).toBe(live);
  jest.advanceTimersByTime(6000);
  phone({ steps: 305 });
  expect(sum).toBe(live + 5);
});

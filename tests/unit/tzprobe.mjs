// Se corre con distintas zonas del dispositivo (TZ=…): tiene que dar lo mismo
import { store } from './fakeenv.mjs';
const st = await import('../../src/lib/state.js');
const live = await import('../../src/lib/live.js');
const { S, freshState } = st;
store.clear(); Object.assign(S, { ...freshState(), onboarded: true, trip: { city: 'paris', days: 0, start: '2027-01-19', legs: [{ id: 'LP', city: 'paris', start: '2027-01-19', end: '2027-01-22', hotel: null }] } });
(await import('../../src/lib/trip.js')).syncTrip();
const { instantOf } = await import('../../src/lib/tz.js');
const now = instantOf('2027-01-19', 14 * 60, 'Europe/Paris') - 3600000;      // una hora antes de las 14:00 en París, sea donde sea el teléfono
Date.now = () => now;
const n = live.nowInfo();
const items = [{ kind: 't', date: '2027-01-19', min: 15 * 60, tz: 'Europe/Paris', title: 'A' }, { kind: 't', date: '2027-01-19', min: 12 * 60, tz: 'Europe/Paris', title: 'ya pasó' }, { kind: 't', date: '2027-01-19', min: 16 * 60, tz: 'Europe/London', title: 'Londres 16:00 = París 17:00' }, { kind: 't', date: '2027-01-19', min: 15 * 60 + 30, tz: 'Europe/London', title: 'Londres 15:30 = París 16:30' }];
console.log(JSON.stringify({ n: { date: n.date, min: n.min, ms: n.ms }, until: live.untilText('2027-01-19', 15 * 60, 'Europe/Paris'), order: live.upcoming(items).map(x => x.title) }));

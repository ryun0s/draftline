import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decideRoute } from '../routing.mjs';

test('Auto prefers on-device below 3,000 characters', () => {
  const route = decideRoute({ charCount: 2999, mode: 'auto', onDeviceStatus: 'available' });
  assert.deepEqual(route, {
    sdkMode: 'prefer_on_device',
    engine: 'on-device',
    reason: 'Short draft - on-device first (private, works offline)',
  });
});

test('Auto uses cloud at exactly 3,000 characters', () => {
  const route = decideRoute({ charCount: 3000, mode: 'auto', onDeviceStatus: 'available' });
  assert.deepEqual(route, {
    sdkMode: 'only_in_cloud',
    engine: 'cloud',
    reason: 'Long text -> cloud',
  });
});

test('Auto uses cloud for long drafts', () => {
  const route = decideRoute({ charCount: 4000, mode: 'auto', onDeviceStatus: 'unknown' });
  assert.deepEqual(route, {
    sdkMode: 'only_in_cloud',
    engine: 'cloud',
    reason: 'Long text -> cloud',
  });
});

test('Private uses only the device even for a long draft', () => {
  const route = decideRoute({ charCount: 4000, mode: 'private', onDeviceStatus: 'available' });
  assert.deepEqual(route, {
    sdkMode: 'only_on_device',
    engine: 'on-device',
    reason: 'Private mode selected',
  });
});

test('Private blocks when the device model is unavailable', () => {
  const route = decideRoute({ charCount: 50, mode: 'private', onDeviceStatus: 'unavailable' });
  assert.deepEqual(route, {
    blocked: true,
    reason: 'On-device model is not available in this browser',
  });
});

test('Cloud uses only the cloud even for a short draft', () => {
  const route = decideRoute({ charCount: 50, mode: 'cloud', onDeviceStatus: 'available' });
  assert.deepEqual(route, {
    sdkMode: 'only_in_cloud',
    engine: 'cloud',
    reason: 'Cloud mode selected',
  });
});

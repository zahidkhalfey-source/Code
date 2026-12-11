import { inviteMessage, makeInviteCode } from '../share';

test('invite codes are 6 readable characters', () => {
  const code = makeInviteCode(new Uint8Array([0, 1, 31, 32, 200, 255]));
  expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
});

test('invite message includes link and code', () => {
  expect(inviteMessage('Shopping', 'ABC234')).toContain('tabs://join/ABC234');
  expect(inviteMessage('Shopping', 'ABC234')).toContain('code ABC234');
});

const test = require('node:test');
const assert = require('node:assert');

// SendScreen supplies `recipientAddress`; the chain formatters in
// unified_abstraction_layer.js historically read only `details.to`, leaving
// the recipient undefined. These tests pin the aligned, fail-closed contract.
// No live transaction is sent: only the mock formatters are exercised.
let WalletBridge;
let resolveRecipientAddress;

test.before(async () => {
  ({ WalletBridge, resolveRecipientAddress } = await import(
    '../services/unified_abstraction_layer.js'
  ));
});

test('resolveRecipientAddress accepts recipientAddress (SendScreen field)', () => {
  assert.strictEqual(
    resolveRecipientAddress({ recipientAddress: ' 0xRecipient ' }),
    '0xRecipient'
  );
});

test('resolveRecipientAddress accepts to (formatter field)', () => {
  assert.strictEqual(resolveRecipientAddress({ to: 'bc1qrecipient' }), 'bc1qrecipient');
});

test('resolveRecipientAddress accepts both fields when they agree', () => {
  assert.strictEqual(
    resolveRecipientAddress({ to: '0xRecipient', recipientAddress: ' 0xRecipient ' }),
    '0xRecipient'
  );
});

test('resolveRecipientAddress fails closed when recipient is missing', () => {
  assert.throws(() => resolveRecipientAddress({ amount: '1' }), /Missing recipient address/);
  assert.throws(() => resolveRecipientAddress({}), /Missing recipient address/);
  assert.throws(() => resolveRecipientAddress(null), /recipient address are required/);
  assert.throws(() => resolveRecipientAddress(undefined), /recipient address are required/);
});

test('resolveRecipientAddress fails closed on blank or non-string recipient', () => {
  assert.throws(() => resolveRecipientAddress({ recipientAddress: '   ' }), /non-empty string/);
  assert.throws(() => resolveRecipientAddress({ to: '' }), /non-empty string/);
  assert.throws(() => resolveRecipientAddress({ to: 42 }), /non-empty string/);
});

test('resolveRecipientAddress fails closed on conflicting fields', () => {
  assert.throws(
    () => resolveRecipientAddress({ to: '0xA', recipientAddress: '0xB' }),
    /Conflicting recipient addresses/
  );
});

test('every chain formatter uses recipientAddress from SendScreen', async () => {
  const cases = [
    ['ETH', (tx) => tx.to],
    ['BTC', (tx) => tx.outputs[0].to],
    ['SOL', (tx) => tx.to],
  ];
  for (const [symbol, recipientOf] of cases) {
    WalletBridge.setNetwork(symbol);
    const tx = await WalletBridge.activeCoinHandler.formatTransaction({
      recipientAddress: 'recipient-addr',
      amount: '0.5',
    });
    assert.strictEqual(recipientOf(tx), 'recipient-addr', symbol);
  }
});

test('every chain formatter fails closed without a recipient', async () => {
  for (const symbol of ['ETH', 'BTC', 'SOL']) {
    WalletBridge.setNetwork(symbol);
    await assert.rejects(
      WalletBridge.activeCoinHandler.formatTransaction({ amount: '0.5' }),
      /Missing recipient address/,
      symbol
    );
    await assert.rejects(
      WalletBridge.activeCoinHandler.formatTransaction({
        to: 'addr-a',
        recipientAddress: 'addr-b',
        amount: '0.5',
      }),
      /Conflicting recipient addresses/,
      symbol
    );
  }
});

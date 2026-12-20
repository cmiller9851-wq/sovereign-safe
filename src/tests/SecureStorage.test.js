const test=require('node:test'); const assert=require('node:assert'); const fs=require('node:fs'); const path=require('node:path');
const root=path.join(__dirname,'..','..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('secret storage is keychain-only, no plaintext AsyncStorage',()=>{
 for(const f of ['src/utils/SecureStorage.js','src/services/BiometricsService.js']){
  assert.ok(!read(f).includes('async-storage'),f); assert.ok(read(f).includes('expo-secure-store'),f);
 }
});
test('no secret logging or mnemonic navigation params',()=>{
 const files=['src/security/mpc_sharder.js','src/core/hd_key_generator.js','src/screens/WalletSetupScreen.jsx','src/screens/BackupRecoveryScreen.js','src/services/BiometricsService.js'];
 for(const f of files){
  const t=read(f);
  assert.ok(!/console\.log\([^)]*(share|mnemonic|privateKey)/i.test(t),f);
  assert.ok(!t.includes("navigate('BackupRecovery', { mnemonic })"),f);
 }
});
test('no import-time example secret storage',()=>{
 assert.ok(!read('src/services/BiometricsService.js').includes('MOCK_GENERATED_SHARE'));
 assert.ok(!read('src/security/mpc_sharder.js').includes('MOCK_PRIVATE_KEY'));
});

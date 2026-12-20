import React from 'react';
import { View, Text } from 'react-native';
// Never retrieve or log the mnemonic here; backup is shown once during setup.
const BackupRecoveryScreen = () => (
  <View><Text>Store your recovery phrase offline. It is never logged or transmitted.</Text></View>
);
export default BackupRecoveryScreen;

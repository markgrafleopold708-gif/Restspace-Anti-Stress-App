import { Alert } from 'react-native';

export const confirmDelete = (title: string, message: string, onDelete: () => void) =>
  Alert.alert(title, message, [
    { text: 'Abbrechen', style: 'cancel' },
    { text: 'Löschen', style: 'destructive', onPress: onDelete },
  ]);
export const inform = (title: string, message: string) => Alert.alert(title, message);

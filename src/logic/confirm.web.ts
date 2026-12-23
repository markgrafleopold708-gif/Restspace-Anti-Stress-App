/** Nur zum Testen im Browser, dort zeigt React Native keine Hinweise. */
export const confirmDelete = (title: string, message: string, onDelete: () => void) => {
  if (window.confirm(`${title}\n${message}`)) onDelete();
};
export const inform = (title: string, message: string) => window.alert(`${title}\n${message}`);

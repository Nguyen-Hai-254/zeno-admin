export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể hoàn tất thao tác.';
}

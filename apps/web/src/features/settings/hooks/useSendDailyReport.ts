import { useMutation } from '@tanstack/react-query';
import { sendDailyReport } from '../api/daily-report-api';

export function useSendDailyReport() {
  return useMutation({ mutationFn: sendDailyReport });
}

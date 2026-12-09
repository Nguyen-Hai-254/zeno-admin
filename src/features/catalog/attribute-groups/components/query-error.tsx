import { Button } from '@/components/ui/button';
import { errorMessage } from '../../errors';

export function QueryError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className='space-y-2'>
      <p role='alert' className='text-destructive'>
        {errorMessage(error)}
      </p>
      <Button type='button' variant='outline' onClick={retry}>
        Thử lại
      </Button>
    </div>
  );
}

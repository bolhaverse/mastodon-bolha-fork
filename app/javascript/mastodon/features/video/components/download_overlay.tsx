import { FormattedMessage, FormattedNumber, useIntl } from 'react-intl';

import { Button } from '@/mastodon/components/button';

import type { DownloadProgress } from '../full_download';

const megabytes = (bytes: number) => bytes / 1e6;

export const DownloadOverlay: React.FC<{
  progress: DownloadProgress;
  onCancel: () => void;
}> = ({ progress: { loaded, total }, onCancel }) => {
  const intl = useIntl();
  const ratio = total ? Math.min(loaded / total, 1) : undefined;

  return (
    <div className='video-player__download'>
      <div className='video-player__download__label' aria-hidden>
        {ratio === undefined ? (
          <FormattedMessage
            id='video.loading_size'
            defaultMessage='Loading: {size} MB'
            values={{
              size: (
                <FormattedNumber
                  value={megabytes(loaded)}
                  maximumFractionDigits={0}
                />
              ),
            }}
          />
        ) : (
          <FormattedMessage
            id='video.loading_percent'
            defaultMessage='Loading {percent}'
            values={{
              percent: (
                <FormattedNumber
                  value={Math.floor(ratio * 100) / 100}
                  style='percent'
                />
              ),
            }}
          />
        )}
      </div>

      <div
        className='video-player__download__bar'
        role='progressbar'
        aria-label={intl.formatMessage({
          id: 'video.loading',
          defaultMessage: 'Loading the video',
        })}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          ratio === undefined ? undefined : Math.floor(ratio * 100)
        }
      >
        <div style={{ width: `${(ratio ?? 0) * 100}%` }} />
      </div>

      <Button size='xs' color='media' type='button' onClick={onCancel}>
        <FormattedMessage id='video.loading_cancel' defaultMessage='Cancel' />
      </Button>
    </div>
  );
};

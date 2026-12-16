import type { ReactNode } from 'react';
import { classNames } from '@junipero/react';
import { AppWindow, Newspaper, PanelBottom, SquareSquare, X } from 'lucide-react';

import type { PreviewMode } from '../types';

const Bar = ({ className, width }: { className?: string; width: string }) => (
  <div
    className={classNames('h-2.5 rounded-full bg-cv-line', className)}
    style={{ width }}
  />
);

const Paragraph = ({ lines = 4 }: { lines?: number }) => (
  <div className="flex flex-col gap-2.5">
    { Array.from({ length: lines }).map((_, i) => (
      <Bar key={i} width={i === lines - 1 ? '62%' : `${96 - (i % 3) * 4}%`} />
    )) }
  </div>
);

export const SiteHeader = () => (
  <div
    className={classNames(
      'flex items-center justify-between gap-4 h-14',
      'px-6 border-b border-cv-border bg-cv-site',
    )}
  >
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded bg-cv-strong" />
      <Bar width="88px" className="opacity-70" />
    </div>
    <div className="flex items-center gap-4">
      <Bar width="48px" />
      <Bar width="48px" />
      <Bar width="48px" />
    </div>
  </div>
);

/**
 * Beginning of a fake article: title, chapô & a few paragraphs
 */
export const ArticleSkeleton = ({
  paragraphs = 2,
  fade = false,
}: {
  paragraphs?: number;
  fade?: boolean;
}) => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-col gap-3">
      <Bar width="72px" className="bg-ash-accent/50" />
      <div className="h-6 w-[90%] rounded-md bg-cv-strong" />
      <div className="h-6 w-[60%] rounded-md bg-cv-strong" />
    </div>
    <div className="h-40 rounded-lg bg-cv-media" />
    { Array.from({ length: paragraphs }).map((_, i) => (
      <div
        key={i}
        className={classNames('relative', {
          // Last visible paragraph fades out above the previewed content
          '[mask-image:linear-gradient(to_bottom,black,transparent)]':
            fade && i === paragraphs - 1,
        })}
      >
        <Paragraph lines={i % 2 ? 3 : 4} />
      </div>
    )) }
  </div>
);

const Website = ({ children }: { children?: ReactNode }) => (
  <div
    className={classNames(
      'relative bg-cv-site shadow-sm overflow-hidden',
      'select-none',
    )}
  >
    <SiteHeader />
    { children }
  </div>
);

const BackgroundArticle = () => (
  <div className="absolute inset-x-0 top-14 bottom-0">
    <div className="max-w-[680px] mx-auto px-6 py-10">
      <ArticleSkeleton paragraphs={6} />
    </div>
  </div>
);

export const pagePreviewMode = (): PreviewMode => ({
  id: 'page',
  name: t => t('ash.preview.modes.page', 'Full page'),
  icon: <AppWindow className="size-5" />,
  frameClassName: 'bg-cv-page shadow-sm min-h-[480px]',
});

export const articlePreviewMode = (): PreviewMode => ({
  id: 'article',
  name: t => t('ash.preview.modes.article', 'Inside an article'),
  icon: <Newspaper className="size-5" />,
  frameClassName: 'bg-cv-page',
  render: ({ children }) => (
    <Website>
      <div
        className={classNames(
          'max-w-[680px] mx-auto px-6 pt-10 pb-16',
          'flex flex-col gap-6',
        )}
      >
        <ArticleSkeleton paragraphs={2} fade />
        <div className="select-text">{ children }</div>
      </div>
    </Website>
  ),
});

export const modalPreviewMode = (): PreviewMode => ({
  id: 'modal',
  name: t => t('ash.preview.modes.modal', 'Modal'),
  icon: <SquareSquare className="size-5" />,
  frameClassName: 'bg-cv-page',
  render: ({ children }) => (
    <Website>
      <div className="relative min-h-[720px]">
        <BackgroundArticle />
        <div className="absolute inset-0 bg-cv-backdrop" />
        <div
          className={classNames(
            'relative flex justify-center px-4 py-20',
          )}
        >
          <div
            className={classNames(
              'relative w-full max-w-[560px] bg-cv-page',
              'rounded-xl shadow-xl p-6 select-text',
            )}
          >
            <div
              aria-hidden
              className={classNames(
                'absolute top-3 right-3 w-6 h-6',
                'flex items-center justify-center text-cv-label',
              )}
            >
              <X className="size-3" />
            </div>
            { children }
          </div>
        </div>
      </div>
    </Website>
  ),
});

export const drawerPreviewMode = (): PreviewMode => ({
  id: 'drawer',
  name: t => t('ash.preview.modes.drawer', 'Bottom drawer'),
  icon: <PanelBottom className="size-5" />,
  frameClassName: 'bg-cv-page',
  render: ({ children }) => (
    <Website>
      <div className="relative min-h-[720px] flex flex-col">
        <BackgroundArticle />
        <div className="absolute inset-0 bg-cv-backdrop opacity-40" />
        <div className="flex-auto min-h-60" />
        <div
          className={classNames(
            'relative bg-cv-page rounded-t-2xl px-6 pt-3',
            'pb-8 shadow-[0_-8px_30px_var(--color-shadow)]',
            'select-text',
          )}
        >
          <div
            aria-hidden
            className={classNames(
              'w-10 h-1 rounded-full bg-cv-line mx-auto',
              'mb-5',
            )}
          />
          <div className="max-w-[720px] mx-auto">{ children }</div>
        </div>
      </div>
    </Website>
  ),
});

export const defaultPreviewModes = (): PreviewMode[] => [
  pagePreviewMode(),
  articlePreviewMode(),
  modalPreviewMode(),
  drawerPreviewMode(),
];

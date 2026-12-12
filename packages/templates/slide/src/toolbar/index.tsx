import { useRenderContext } from '@blog/context/runtime';
import { Export, ProgressRing } from '@blog/icons';
import { PrimaryTitleFont } from '@blog/styles';
import styles from './index.jss';

const s = styles.classes;

interface ToolbarProps {
  title: string;
  showPageNumber: boolean;
}

function Icon({ path, size = 18 }: { path: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function ReadingHint() {
  return (
    <div className={s.hint} hidden>
      <span className={s.keyboard}>
        {'按 '}
        <kbd>←</kbd>
        {' '}
        <kbd>→</kbd>
        {' '}
        键翻页
      </span>
      <span className={s.touch}>
        <Icon size={16} path="M2 12h20M7 7l-5 5 5 5m10-10 5 5-5 5" />
        左右滑动翻页
      </span>
      <span className={s.reading}>
        <Icon size={16} path="M8 8l13 5-6 2-2 6zM3 3l2 2m5-3v2M2 10h2m13 7 4 4" />
        也可以点下方箭头
      </span>
      <span className={s.presenting}>点击画面看下一页</span>
    </div>
  );
}

export function Toolbar({ title, showPageNumber }: ToolbarProps) {
  const { page } = useRenderContext();
  const titleFont = page.getFontBucket(PrimaryTitleFont.fontFamily);

  return (
    <nav className={s.toolbar} aria-label="幻灯片导航" hidden>
      <div className={s.rail}>
        <div className={s.track}>
          <div className={s.fill} />
          <div className={s.marks} />
          <span className={s.thumb} />
        </div>
        <input
          className={s.seek}
          type="range"
          min="1"
          defaultValue="1"
          aria-label="阅读进度，拖动跳页"
        />
        <div className={s.tip} hidden />
      </div>
      <div className={s.row}>
        <button
          className={s.menu}
          type="button"
          aria-label="目录"
          aria-controls="slide-directory"
          aria-expanded="false"
        >
          <Icon path="M3 6h.01M3 12h.01M3 18h.01M8 6h13M8 12h13M8 18h13" />
          <span className={s.menuLabel}>目录</span>
          <span className={s.divider} aria-hidden="true" />
          <span className={s.chapter} />
        </button>
        <div className={s.turn}>
          <button
            className={s.prev}
            type="button"
            aria-label="上一页"
            title="上一页"
          >
            <Icon size={22} path="M20 12H4m7-7-7 7 7 7" />
          </button>
          {showPageNumber && (
            <span className={s.counter}>
              <input
                className={s.currentPage}
                type="text"
                inputMode="numeric"
                enterKeyHint="go"
                aria-label="当前页码，输入后按回车跳转"
                title="输入页码，按回车跳转"
              />
              <span aria-hidden="true">/</span>
              <span className={s.totalPages} />
            </span>
          )}
          <button
            className={s.next}
            type="button"
            aria-label="下一页"
            title="下一页"
          >
            <Icon size={22} path="M4 12h16m-7-7 7 7-7 7" />
            <Icon size={20} path="M3 4v6h6M3.4 10a9 9 0 1 1 .6 6" />
          </button>
        </div>
        <div className={s.actions}>
          <button
            className={s.export}
            type="button"
            aria-label="下载 PDF"
            title="下载 PDF"
          >
            <Export className={s.exportIcon} width="18" height="18" />
            <ProgressRing className={s.exportProgress} width="18" height="18" />
          </button>
          <button
            className={s.play}
            type="button"
            aria-label="全屏放映"
            title="全屏放映"
          >
            <Icon path="M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4" />
          </button>
        </div>
      </div>
      <div className={s.panel} id="slide-directory" hidden>
        <div className={s.heading}>
          <strong className={titleFont.getClassName()}>{title}</strong>
        </div>
        <div className={s.entries} />
      </div>
      <span className={s.announcement} aria-live="polite" aria-atomic="true" />
    </nav>
  );
}

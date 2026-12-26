import { useRenderContext } from '@blog/context/runtime';
import { PrimaryTitleFont } from '@blog/styles';

interface PageTitleProps {
  as?: 'h1' | 'h2';
  children: string;
}

export function PageTitle({ as: Heading = 'h2', children }: PageTitleProps) {
  const { page, isPreBuild } = useRenderContext();
  const font = page.getFontBucket(PrimaryTitleFont.fontFamily);
  if (isPreBuild) font.addText(children);
  return <Heading className={font.getClassName()}>{children}</Heading>;
}

import type {
  DefineResourcesOptions,
  LinkAssetData,
  PreloadAssetData,
  ScriptAssetData,
  StyleAssetData,
  TemplateAsset,
  TemplateResources,
  TemplateScriptAsset,
} from '@blog/types';
import { mergeBrowserConfig } from '../browser-config';

const isScriptPath = (path: string) => path.split(/[?#]/)[0].endsWith('.js');
const isStylePath = (path: string) => path.split(/[?#]/)[0].endsWith('.css');
const copyReference = (asset: TemplateAsset): TemplateAsset => (
  typeof asset === 'string' ? asset : { ...asset }
);

function getPath(asset: TemplateAsset): string | undefined {
  if (typeof asset === 'string') {
    return asset;
  }

  return 'src' in asset ? asset.src : asset.href;
}

function getKey(asset: TemplateAsset): string {
  if (typeof asset === 'string') {
    const kind = isScriptPath(asset) ? 'script' : isStylePath(asset) ? 'style' : 'asset';
    return `${kind}:${asset}`;
  }

  if ('src' in asset) {
    return `script:${asset.src}`;
  }

  if ('rel' in asset) {
    return `link:${JSON.stringify([asset.rel, asset.href, asset.type])}`;
  }

  if ('as' in asset) {
    // 同一地址可以有不同的预加载条件，不能只按 href 合并。
    return `preload:${JSON.stringify([
      asset.href,
      asset.as,
      asset.type,
      asset.crossOrigin,
      asset.media,
    ])}`;
  }

  return asset.inline
    ? `inline-style:${JSON.stringify([asset.css, asset.media])}`
    : `style:${asset.href}`;
}

/**
 * 收集模板资源引用
 */
export function defineResources(
  assets: readonly TemplateAsset[] = [],
  { browserConfig = {} }: DefineResourcesOptions = {},
): TemplateResources {
  const references = assets.map(copyReference);
  const getAssetReferences = (): TemplateAsset[] => {
    const result = new Map<string, TemplateAsset>();
    for (const asset of references) {
      if (process.env.NODE_ENV === 'production' && getPath(asset)?.endsWith('.map')) {
        continue;
      }

      const key = getKey(asset);
      const previous = result.get(key);

      if (previous === undefined || typeof previous === 'string' || typeof asset !== 'string') {
        result.set(key, asset);
      }
    }
    return [...result.values()].map(copyReference);
  };
  const getScripts = (position: 'head' | 'body'): ScriptAssetData[] => (
    getAssetReferences().flatMap((asset) => {
      if (typeof asset === 'string') {
        return position === 'body' && isScriptPath(asset) ? [{ src: asset }] : [];
      }

      if ('src' in asset) {
        const { position: target = 'body', ...script } = asset;
        return target === position ? [script] : [];
      }

      return [];
    })
  );

  return {
    getBrowserConfig: () => mergeBrowserConfig(browserConfig),
    getAssetReferences,
    getAssetNames: () => {
      const paths = getAssetReferences().map(getPath).filter((path) => path !== undefined);
      return [...new Set(paths)];
    },
    getScripts: () => getScripts('body'),
    getPreScripts: () => getScripts('head'),
    getStyles: () => getAssetReferences().flatMap<StyleAssetData>((asset) => {
      if (typeof asset === 'string') {
        return isStylePath(asset) ? [{ href: asset }] : [];
      }

      return 'src' in asset || 'as' in asset || 'rel' in asset ? [] : [asset];
    }),
    getLinks: () => getAssetReferences().filter(
      (asset): asset is LinkAssetData => typeof asset !== 'string' && 'rel' in asset,
    ),
    getPreloadAssets: () => getAssetReferences().filter(
      (asset): asset is PreloadAssetData => typeof asset !== 'string' && 'as' in asset,
    ),
    addAssetNames: (...items) => {
      references.push(...items);
    },
    insertAssetNames: (...items) => {
      references.unshift(...items);
    },
    addPreloadAssets: (...items) => {
      references.push(...items.map(copyReference));
    },
    replaceAssetName: (oldAsset, newAsset) => {
      references.forEach((asset, index) => {
        if (typeof asset === 'string') {
          if (asset === oldAsset) {
            references[index] = newAsset;
          }
        }
        else if ('src' in asset) {
          if (asset.src === oldAsset) {
            asset.src = newAsset;
          }
        }
        else if (asset.href === oldAsset) {
          asset.href = newAsset;
        }
      });
    },
  };
}

/** 合并资源配置 */
export function mergeResources(...resources: TemplateResources[]): TemplateResources {
  return defineResources(resources.flatMap((item) => item.getAssetReferences()), {
    browserConfig: mergeBrowserConfig(...resources.map((item) => item.getBrowserConfig())),
  });
}

/** 配置一组产物 */
export function withScriptOptions(
  assets: readonly string[],
  options: Omit<TemplateScriptAsset, 'src'>,
): TemplateAsset[] {
  return assets.map((path) => isScriptPath(path) ? { ...options, src: path } : path);
}

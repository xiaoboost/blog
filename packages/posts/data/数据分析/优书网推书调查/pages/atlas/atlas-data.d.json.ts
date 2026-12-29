// 地图有四万多条记录，编辑器只需读取这份类型，无需逐条推导。
interface AtlasBook {
  /** 案例和共评书目引用的编号，从 0 连续编号。调整行序时保留原编号。 */
  index: number;
  title: string;
  author: string;
  /** 地图坐标。没有进入六个聚落的书保留坐标，但不绘制。 */
  x: number;
  y: number;
  group: number | null;
  subgroup: number | null;
  /** 点的大小和亮度所用的热度等级，范围 0 到 31。 */
  sizeLevel: number;
  yuanqiuRating: number | null;
  reviews: number;
  score: number | null;
  activeYears: number[];
  peakYear: number;
  tags: string[];
  /** 根据书评专项补充的题材标签，在单书详情中高亮。 */
  supplementaryTags?: string[];
  neighbors: { index: number; sharedReaders: number }[];
}

declare const atlasData: {
  width: number;
  height: number;
  /** 从上到下逐行排列，空白位置为 null。 */
  groupGrid: (number | null)[][];
  subgroupGrid: (number | null)[][];
  books: AtlasBook[];
};

export default atlasData;

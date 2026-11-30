export type Photo = {
  src: string; // /photos/<id>.jpg (1600w)
  srcSm: string; // /photos/<id>-sm.jpg (800w)
  w: number;
  h: number;
  author: string;
  license: string;
  page: string; // Wikimedia Commons file page
};

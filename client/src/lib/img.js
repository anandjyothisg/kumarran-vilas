import dims from '../data/image-dims.json';

/** width/height attributes for a site image (from the generated manifest). */
export function imgSize(src) {
  const d = dims[src];
  return d ? { width: d[0], height: d[1] } : {};
}

import wordmarkJson from './data/wordmark.json';
import type { WordmarkData } from './types';

const wordmark = wordmarkJson as unknown as WordmarkData;

export default function NotFound() {
  return (
    <>
      <p>这一页，我没写。<br />链接可能敲错了，或者这个页面已经被我删掉。站很小，回去的路只有一条。<br /><span lang="en">This page does not exist.</span><br /><a href="/">回到首页 / Home</a></p>
      <svg viewBox={wordmark.notFound.viewBox} aria-hidden="true">
        {wordmark.notFound.paths.map((d, index) => <path key={index} d={d} />)}
      </svg>
    </>
  );
}

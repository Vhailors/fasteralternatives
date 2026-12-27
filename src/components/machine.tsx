/** HttpArena keeps its hardware specification outside the individual result files. */
export function Machine({ machine, url }: { machine: string; url?: string }) {
  const revision = url?.match(/^https:\/\/github\.com\/http-arena\/HttpArena\/(?:tree|blob)\/([a-f0-9]{40})\//)?.[1];

  if (!revision) return machine;

  return <a href={`https://github.com/http-arena/HttpArena/blob/${revision}/site/content/docs/hardware/_index.md#processor`}>{machine}</a>;
}

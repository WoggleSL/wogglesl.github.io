import { data } from '../../lib/data';
import { renderIssueMarkdown } from '../../lib/wiki.server';

export const prerender = true;

/** Splits CHANGELOG.md into its "## " sections, keyed by the heading text. */
function sections(md: string): { heading: string; body: string }[] {
  const out: { heading: string; body: string }[] = [];
  for (const part of md.split(/^## /m).slice(1)) {
    const nl = part.indexOf('\n');
    out.push({ heading: part.slice(0, nl).trim(), body: part.slice(nl + 1).trim() });
  }
  return out;
}

const osOf = (name: string) => {
  const n = name.toLowerCase();
  if (/sha256|checksum/.test(n)) return 'Checksums';
  if (n.includes('flatpak')) return 'Flatpak';
  if (/macos|darwin|\.dmg$/.test(n)) return 'macOS';
  if (n.includes('windows') || /\.(exe|msi)$/.test(n)) return 'Windows';
  if (n.includes('linux') || /\.(appimage|deb|rpm)$/.test(n)) return 'Linux';
  return 'Other';
};

export async function load() {
  const log = sections(data.changelog ?? '');
  const render = (md: string) => (md ? renderIssueMarkdown(md, 'woggle') : Promise.resolve(''));

  const upcoming = await Promise.all(
    (data.milestones ?? []).map(async (m) => {
      const un = log.find((s) => /^unreleased/i.test(s.heading) && s.heading.includes(`(${m.title})`));
      const total = m.open + m.closed;
      return { ...m, total, pct: total ? Math.round((m.closed / total) * 100) : 0, changelogHtml: un ? await render(un.body) : '' };
    })
  );

  const published = await Promise.all(
    data.releases.map(async (r) => {
      const sec = log.find((s) => s.heading.split(/\s+/)[0] === r.tag);
      const html = await render(sec ? sec.body : (r.body ?? ''));
      const assets = r.assets.map((a) => ({ name: a.name, size: a.size, url: a.url, os: osOf(a.name) }));
      return {
        name: r.name,
        tag: r.tag,
        url: r.url,
        prerelease: r.prerelease,
        publishedAt: r.publishedAt,
        bodyHtml: html,
        downloads: assets.filter((a) => a.os !== 'Checksums'),
        checksums: assets.find((a) => a.os === 'Checksums')
      };
    })
  );
  return { upcoming, stable: published.filter((r) => !r.prerelease), earlier: published.filter((r) => r.prerelease) };
}

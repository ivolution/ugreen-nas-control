import { $ } from 'bun';
import { parseChangelog } from './changes';

const escape = (text: string) => text.replace(/[\\`*_[\]<>]/g, '\\$&');

const compare = (a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base' }) || (a < b ? -1 : a > b ? 1 : 0);

export function contributors(log: string, credited: string[], repository: string): { logins: string[]; names: string[] } {
    const owner = repository.split('/')[0].toLowerCase();
    const logins = new Map<string, string>();
    const names = new Map<string, string>();
    const addLogin = (login: string) => {
        if (/\[bot\]/i.test(login) || login.toLowerCase() === owner) return;
        if (!logins.has(login.toLowerCase())) logins.set(login.toLowerCase(), login);
    };
    function add(name: string, email: string) {
        name = name.trim();
        email = email.trim().toLowerCase();
        if (/\[bot\]/i.test(name + email)) return;
        if (!name || !email) throw new Error('Missing contributor identity');
        const login = email.match(/^(?:\d+\+)?([a-z\d-]+)@users\.noreply\.github\.com$/)?.[1];
        if (login) addLogin(login);
        else if (!names.has(email)) names.set(email, escape(name));
    }
    for (const record of log.split('\x1e').map(s => s.trim()).filter(Boolean)) {
        const fields = record.split('\0');
        if (fields.length !== 3) throw new Error('Malformed contributor log');
        const [name, email, body] = fields;
        add(name, email);
        for (const coauthor of body.matchAll(/^Co-authored-by:\s*(.+?)\s*<([^<>]+)>\s*$/gim)) add(coauthor[1], coauthor[2]);
    }
    for (const line of credited) for (const match of line.matchAll(/\]\(https:\/\/github\.com\/([A-Za-z\d](?:[A-Za-z\d-]*[A-Za-z\d])?)\/?\)/g)) addLogin(match[1]);
    return { logins: [...logins.values()].sort(compare), names: [...names.values()].sort(compare) };
}

function joinNames(names: string[]): string {
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

export function releaseNotes(version: string, changelog: string, log: string, repository: string): string {
    const release = parseChangelog(changelog).find(r => r.version === version);
    if (!release?.lines.length) throw new Error(`No changelog entries for ${version}`);
    const { logins, names } = contributors(log, release.lines, repository);
    if (!logins.length && !names.length) throw new Error('No release contributors found');
    const line = [logins.map(login => `@${login}`).join(' '), names.length && logins.length ? 'and' : '', names.length ? joinNames(names) : ''].filter(Boolean).join(' ');
    return `Install: https://raw.githubusercontent.com/${repository}/main/plugin/ugreen-nas-control.plg

## What's changed

${release.lines.map(line => `- ${line}`).join('\n')}

## Contributors

${line}

Commit authors, co-authors and everyone credited in the changes above.
`;
}

if (import.meta.main) {
    const [version, target] = process.argv.slice(2);
    const repository = process.env.GITHUB_REPOSITORY;
    if (!version || !target || !repository) throw new Error('Usage: release-notes.ts <version> <target>; GITHUB_REPOSITORY is required');
    const changelog = await Bun.file('CHANGELOG.md').text();
    const releases = parseChangelog(changelog);
    if (releases[0]?.version !== version || !releases[1]) throw new Error('Expected the folded release and its predecessor in CHANGELOG.md');
    const base = `v${releases[1].version}`;
    const log = await $`git log --no-merges --format=%aN%x00%aE%x00%B%x1e ${`${base}..${target}`} --`.quiet().text();
    process.stdout.write(releaseNotes(version, changelog, log, repository));
}

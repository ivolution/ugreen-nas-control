import { expect, test } from 'bun:test';
import { contributors, releaseNotes } from './release-notes';

const repo = 'ugreen-nas-control/ugreen-nas-control';
const commit = (name: string, email: string, body = '') => `${name}\0${email}\0${body}\x1e\n`;
const changelog =
    '# Changelog\n\n## 5.7.0\n\n- MQTT settings.\n- Fix reported by [Tester](https://github.com/tester) in [#12](https://github.com/ugreen-nas-control/ugreen-nas-control/issues/12), see [repo](https://github.com/ugreen-nas-control/ugreen-nas-control) and [bot](https://github.com/dependabot[bot]).\n- Thanks [alexanderschubert](https://github.com/alexanderschubert).\n\n## 5.6.0\n\n- Old change by [old](https://github.com/old).\n';

test('mentions authors and credited reporters, deduplicated and sorted, ignoring issue URLs, the owner and bots', () => {
    const log =
        commit('Jens', '77627854+j3n57h0m45@users.noreply.github.com') +
        commit('Alexander', '23248850+alexanderschubert@users.noreply.github.com') +
        commit('github-actions[bot]', '41898282+github-actions[bot]@users.noreply.github.com');
    const notes = releaseNotes('5.7.0', changelog, log, repo);
    expect(notes).toContain('## Contributors\n\n@alexanderschubert @j3n57h0m45 @tester\n\nCommit authors, co-authors and everyone credited in the changes above.\n');
    expect(notes).toContain('- Fix reported by [Tester](https://github.com/tester) in');
    expect(notes).not.toContain('@old');
    expect(notes).not.toContain('@dependabot');
    expect(notes).not.toContain('@ugreen-nas-control');
});

test('includes co-authors and matches logins case-insensitively', () => {
    const log = commit('Jens', 'j3n57h0m45@users.noreply.github.com', 'Change\n\nCo-authored-by: Alex <alexanderschubert@users.noreply.github.com>\n');
    expect(contributors(log, ['[AlexanderSchubert](https://github.com/AlexanderSchubert/)'], repo)).toEqual({
        logins: ['alexanderschubert', 'j3n57h0m45'],
        names: [],
    });
});

test('keeps authors without a GitHub login as escaped plain names without exposing their email', () => {
    const log = commit('Jens', 'j3n57h0m45@users.noreply.github.com') + commit('Claude Opus 5.5', 'noreply@anthropic.com') + commit('A [name]', 'private@example.com');
    expect(contributors(log, [], repo).names).toEqual(['A \\[name\\]', 'Claude Opus 5.5']);
    const notes = releaseNotes('5.7.0', changelog, log, repo);
    expect(notes).toContain('@j3n57h0m45 @tester and A \\[name\\] and Claude Opus 5.5\n');
    expect(notes).not.toContain('example.com');
});

test('fails instead of generating incomplete or empty notes', () => {
    expect(() => contributors('bad record', [], repo)).toThrow('Malformed');
    expect(() => releaseNotes('5.8.0', changelog, '', repo)).toThrow('No changelog');
    expect(() => releaseNotes('5.7.0', '# Changelog\n\n## 5.7.0\n\n- Plain change.\n', '', repo)).toThrow('No release contributors');
});

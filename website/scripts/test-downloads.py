"""Exercise the actual downloads in disposable homes, without touching the user's settings."""
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[2]
site = root / 'website' / 'dist'
downloads = site / 'downloads'
html = (site / 'index.html').read_text(encoding='utf8')
manifest = json.loads((root / 'package.json').read_text(encoding='utf8'))


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.anchors = set()
        self.text = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        for key in ('src', 'href'):
            url = attrs.get(key, '')
            if url.startswith('#'):
                self.anchors.add(url[1:])
            if url.startswith('/'):
                assert (site / url[1:]).is_file(), url

    def handle_data(self, data):
        self.text.append(data)


page = Page()
page.feed(html)
assert {'main', 'get-started', 'features', 'how-it-works'} <= page.anchors <= page.ids
text = ''.join(page.text)
assert 'npm install --ignore-scripts ./everyday-writer-mcp.tgz' in text
assert 'npx --package=./everyday-writer.tgz everyday-writer install' in text
assert '3 words and 16 characters' in text
assert 'href="/downloads/SHA256SUMS.txt"' in html
for line in (downloads / 'SHA256SUMS.txt').read_text().splitlines():
    checksum, name = line.split('  ')
    assert f'href="/downloads/{name}"' in html, name
    assert hashlib.sha256((downloads / name).read_bytes()).hexdigest() == checksum, name

with zipfile.ZipFile(downloads / 'everyday-writer-claude-skill.zip') as archive:
    assert archive.testzip() is None
    expected = {'ew/' + f for f in manifest['files']
                if f.startswith(('assets/', 'core/', 'onboarding/', 'skills/', 'references/'))}
    expected.update({'ew/SKILL.md', 'ew/README.md', 'ew/LICENSE'})
    assert sorted(archive.namelist()) == sorted(expected)
    assert archive.read('ew/SKILL.md') == (root / 'SKILL.md').read_bytes()

with tempfile.TemporaryDirectory(prefix='EW download test ') as tmp:
    base = Path(tmp)
    home = base / 'home'
    home.mkdir()
    env = dict(os.environ, HOME=str(home), USERPROFILE=str(home), npm_config_yes='true')
    for filename in ('everyday-writer.tgz', 'everyday-writer-mcp.tgz'):
        shutil.copyfile(downloads / filename, base / filename)

    def run(command, *args):
        subprocess.run([shutil.which(command), *args], cwd=base, env=env,
                       check=True, stdin=subprocess.DEVNULL, timeout=120)

    run('npx', '--package=./everyday-writer.tgz', 'everyday-writer', 'install')
    installed = home / '.codex/skills/everyday-writer'
    assert (installed / 'SKILL.md').read_bytes() == (root / 'SKILL.md').read_bytes()
    assert sorted(p.name for p in (installed / 'resources').iterdir()) == sorted(
        Path(f).name for f in manifest['files'] if f.startswith('resources/'))
    run('npm', 'install', '--ignore-scripts', './everyday-writer-mcp.tgz')
    env['EW_TEST_SERVER_ENTRY'] = str(base / 'node_modules/everyday-writer-mcp/mcp/stdio.mjs')
    run('node', '--test', *map(str, (root / 'mcp/test').glob('*.test.mjs')))
print('Homepage assets, navigation and all three downloads passed.')

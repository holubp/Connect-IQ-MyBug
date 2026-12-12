import shutil
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

import ciq


class PackageTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        for src in [Path('manifest.xml'), *Path('.').glob('resources*/strings/strings.xml')]:
            target = self.root / src
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, target)

    def test_tag_updates_manifest_and_all_language_labels_only(self):
        files = list(self.root.glob('**/*.xml'))
        before = {p: p.read_bytes() for p in files}
        old = ET.parse(self.root / 'manifest.xml').getroot()[0].get('version')
        ciq.prepare(self.root, 'v4.1.23')
        for path in files:
            self.assertEqual(path.read_bytes(), before[path].replace(old.encode(), b'4.1.23'))
        self.assertEqual(len([p for p in files if b'MyBug Version 4.1.23' in p.read_bytes()]), 23)

    def test_nonrelease_does_not_change_version(self):
        manifest = self.root / 'manifest.xml'
        before = manifest.read_bytes()
        ciq.prepare(self.root, '')
        self.assertEqual(manifest.read_bytes(), before)

    def test_reject_bad_tags(self):
        for tag in ('v3.2', '1.2.3', 'v3.2.1-rc1', 'v01.2.3', 'v1.2.3/extra', 'v1.2.3\n'):
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                ciq.prepare(self.root, tag)

    def test_missing_language_is_an_error(self):
        (self.root / 'resources-ces/strings/strings.xml').unlink()
        with self.assertRaises((ValueError, FileNotFoundError)):
            ciq.prepare(self.root, 'v3.5.12')

    def test_incomplete_iq_is_rejected(self):
        out = self.root / 'unpacked'
        out.mkdir()
        shutil.copyfile(self.root / 'manifest.xml', out / 'manifest.xml')
        with self.assertRaises(ValueError):
            ciq.verify(self.root, out)

    def test_wrong_store_id_is_rejected(self):
        manifest = self.root / 'manifest.xml'
        manifest.write_text(manifest.read_text().replace('3fcec157', 'badbad00'))
        with self.assertRaises(ValueError):
            ciq.prepare(self.root, 'v4.1.23')

    def test_candidate_keeps_garmin_version_numeric(self):
        self.assertEqual(ciq.prepare(self.root, 'v4.1.23-rc.2'), '4.1.23')
        self.assertEqual(ciq.application(self.root).get('version'), '4.1.23')
        self.assertEqual(ciq.prepare(self.root, ''), '4.1.23')

    def test_invalid_candidate_tags(self):
        for tag in ('v3.5.13-rc.0', 'v3.5.13-rc.01', 'v3.5.13-rc.1/a', 'v3.5.13-rc.1x'):
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                ciq.prepare(self.root, tag)

    def test_symbols_require_pc_and_source_locations(self):
        f = self.root / 'debug.xml'
        entries = [
            '<entry filename="source/MyBugView.mc" pc="268435660" lineNum="172" symbol="onUpdate"/>',
            '<entry filename="source/MyBugApp.mc" pc="268435700" lineNum="250" symbol="onBackgroundData"/>',
            '<entry filename="source/MyBugBG.mc" pc="268435780" lineNum="31" symbol="onTemporalEvent"/>',
        ]
        xml = '<debugInfo><pcToLineNum>{}</pcToLineNum></debugInfo>'
        for broken in ('', ''.join(entries[1:]), ''.join(entries).replace('lineNum="172"', 'lineNum="0"'),
                       ''.join(entries).replace('pc="268435660"', 'pc="0"')):
            f.write_text(xml.format(broken))
            with self.assertRaises(ValueError):
                ciq.verify_symbols(f)
        f.write_text(xml.format(''.join(entries)))
        ciq.verify_symbols(f)

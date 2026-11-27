import unittest
from html.parser import HTMLParser
from pathlib import Path


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.sections = []
        self.links = []
        self.landmarks = set()
        self.text = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.stack.append((tag, attrs))
        if tag in ('header', 'nav', 'main', 'footer'):
            self.landmarks.add(tag)
        if tag == 'section':
            self.sections.append([attrs.get('id'), '', False])
        if tag == 'a' and any(t == 'nav' for t, _ in self.stack):
            self.links.append([attrs.get('href'), ''])
        if tag in ('h1', 'h2') and self.sections:
            self.sections[-1][2] = True

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        self.text.append(data)
        if any(t == 'section' for t, _ in self.stack):
            self.sections[-1][1] += data
        if self.stack and self.stack[-1][0] == 'a' and self.links:
            self.links[-1][1] += data


class NavigationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = Page()
        cls.page.feed(Path('index.html').read_text(encoding='utf-8-sig'))

    def test_public_page_has_semantic_landmarks_and_demonstrative_brand(self):
        self.assertTrue({'header', 'nav', 'main', 'footer'} <= self.page.landmarks)
        self.assertIn('Vitrine Exemplo', ''.join(self.page.text))
        self.assertIn('Nome demonstrativo', ''.join(self.page.text))

    def test_menu_points_to_ordered_sections(self):
        ids = ['inicio', 'produtos', 'diferenciais', 'sobre', 'contato']
        labels = ['Início', 'Produtos', 'Diferenciais', 'Sobre', 'Contato']
        self.assertEqual(self.page.links, list(zip_links(ids, labels)))
        self.assertEqual([section[0] for section in self.page.sections], ids)

    def test_each_section_has_heading_and_demonstrative_notice(self):
        for section_id, text, heading in self.page.sections:
            with self.subTest(section=section_id):
                self.assertTrue(heading)
                self.assertIn('Conteúdo demonstrativo', text)


def zip_links(ids, labels):
    return [['#' + section_id, label] for section_id, label in zip(ids, labels)]


if __name__ == '__main__':
    unittest.main()

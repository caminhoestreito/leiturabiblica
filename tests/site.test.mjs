import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('a página apresenta gratuidade, dinâmica e formulário completo', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');

  assert.match(html, /participação gratuita/i);
  assert.match(html, /como funciona/i);
  assert.match(html, /id="participar"/);
  for (const name of ['nome', 'cidade', 'contato', 'origem', 'expectativa']) {
    assert.match(html, new RegExp(`name="${name}"`));
  }
  for (const name of ['nome', 'cidade', 'contato']) {
    assert.match(html, new RegExp(`name="${name}"[^>]*required`));
  }
});

test('validação exige nome, cidade e contato', async () => {
  const { validateData } = await import('../script.js');
  assert.deepEqual(validateData({ nome: '', cidade: '', contato: '' }), {
    nome: 'Informe seu nome.',
    cidade: 'Informe sua cidade e estado.',
    contato: 'Informe seu WhatsApp ou telefone.',
  });
});

test('link aponta para Luan e codifica os dados', async () => {
  const { buildWhatsAppUrl } = await import('../script.js');
  const url = buildWhatsAppUrl({
    nome: 'João da Silva',
    cidade: 'Foz do Iguaçu/PR',
    contato: '(45) 99999-0000',
    origem: 'Instagram',
    expectativa: 'Quero compreender melhor a Bíblia.',
  });

  assert.match(url, /^https:\/\/wa\.me\/5546999880881\?text=/);
  const message = decodeURIComponent(url.split('text=')[1]);
  assert.match(message, /João da Silva/);
  assert.match(message, /Foz do Iguaçu\/PR/);
  assert.match(message, /Quero compreender melhor a Bíblia\./);
});

test('campos opcionais vazios não aparecem na mensagem', async () => {
  const { buildWhatsAppUrl } = await import('../script.js');
  const url = buildWhatsAppUrl({
    nome: 'Maria',
    cidade: 'Pato Branco/PR',
    contato: '46999990000',
    origem: '',
    expectativa: '',
  });
  const message = decodeURIComponent(url.split('text=')[1]);

  assert.doesNotMatch(message, /Como conheceu/);
  assert.doesNotMatch(message, /Expectativa/);
});

test('experiência móvel usa respiro lateral e respeita a área segura', async () => {
  const [html, css] = await Promise.all([
    readFile(new URL('index.html', root), 'utf8'),
    readFile(new URL('styles.css', root), 'utf8'),
  ]);

  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1"/);
  assert.match(css, /--mobile-gutter:\s*28px/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
});

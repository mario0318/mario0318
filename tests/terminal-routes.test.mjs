import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { once } from 'node:events';

test('terminal alias and original routes', async (t) => {
  const probe = net.createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  t.after(() => child.kill());
  const base = `http://127.0.0.1:${port}`;
  let root;
  for (let i = 0; i < 100; i++) {
    try { root = await fetch(base); break; } catch { await new Promise(r => setTimeout(r, 50)); }
  }
  assert.ok(root, 'server started');
  const html = await root.text();
  const terminal = await fetch(`${base}/terminal/`);
  assert.equal(terminal.status, 200);
  assert.match(html, /M318/);
  assert.match(await terminal.text(), /mario0318 terminal/);
  for (const route of ['/terminal?x=y', '/terminal/index.html?x=y']) {
    const response = await fetch(`${base}${route}`, { redirect: 'manual' });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), '/terminal/?x=y');
  }
  for (const route of ['/terminal.js', '/terminal.css', '/tracks.json', '/commands.public.json']) {
    const response = await fetch(`${base}${route}`);
    assert.equal(response.status, 200, route);
    assert.doesNotMatch(response.headers.get('content-type'), /text\/html/, route);
  }
  assert.equal((await fetch(`${base}/terminal/not-found`)).status, 404);
});

import { program } from '../cli';
import { getTemplate } from '../templates';

describe('omira CLI', () => {
  it('registers all documented commands', () => {
    const names = program.commands.map((c) => c.name());
    expect(names).toEqual(
      expect.arrayContaining(['create', 'generate', 'analyze', 'refactor', 'test', 'ai', 'interactive'])
    );
  });

  it('exposes the generate alias', () => {
    const gen = program.commands.find((c) => c.name() === 'generate');
    expect(gen).toBeDefined();
    expect(gen?.aliases()).toContain('g');
  });

  it('reports version 1.0.0', () => {
    let err: { code?: string; message?: string } = {};
    const original = program.exitOverride();
    try {
      original.parse(['omira', '--version'], { from: 'user' });
    } catch (e) {
      err = e as { code?: string; message?: string };
    }
    expect(err.code).toBe('commander.version');
    expect(err.message).toContain('1.0.0');
  });

  it('shows help with examples', () => {
    const chunks: string[] = [];
    const spy = jest
      .spyOn(process.stdout, 'write')
      .mockImplementation(((c: unknown) => { chunks.push(String(c)); return true; }) as never);
    try {
      program.outputHelp();
    } finally {
      spy.mockRestore();
    }
    const help = chunks.join('');
    expect(help).toContain('Examples:');
    expect(help).toContain('omira create react MyApp');
  });
});

describe('getTemplate', () => {
  it('builds a template header from type and name', () => {
    expect(getTemplate('react', 'MyApp')).toBe('// Template for react: MyApp');
  });
});

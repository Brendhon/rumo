import { TestBed } from '@angular/core/testing';
import { UnderConstruction } from './under-construction';

describe('UnderConstruction', () => {
  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [UnderConstruction] }).compileComponents();
    const fixture = TestBed.createComponent(UnderConstruction);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders a single page heading', async () => {
    const page = await render();
    const headings = page.querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toContain('A decisão continua sua.');
  });

  it('lists every stage with a text status, not color alone', async () => {
    const page = await render();
    const stages = Array.from(page.querySelectorAll('li'));
    expect(stages.map((li) => li.querySelector('h3')?.textContent?.trim())).toEqual([
      'Fundação',
      'Primeira coleta',
      'Avaliação com IA',
    ]);
    expect(stages.map((li) => li.querySelector('.badge')?.textContent?.trim())).toEqual([
      'Em andamento',
      'Planejado',
      'Planejado',
    ]);
  });

  it('links to the public repository', async () => {
    const page = await render();
    const link = page.querySelector<HTMLAnchorElement>('footer a');
    expect(link?.href).toBe('https://github.com/Brendhon/rumo');
  });
});

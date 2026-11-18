// tab.spec.ts
import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';

import { Tab } from 'bootstrap';

describe('Tab', () => {
  it('should compile', async () => {
    await TestBed.configureTestingModule({
      imports: [Tab],
    }).compileComponents();
    expect(true).toBeTruthy();
  });
});
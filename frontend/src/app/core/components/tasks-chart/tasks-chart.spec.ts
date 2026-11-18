import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TasksChart } from './tasks-chart';

import { Component, ViewChild, SimpleChanges } from '@angular/core';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { BaseChartDirective } from 'ng2-charts';

// Mock de BaseChartDirective
class MockBaseChartDirective {
  update = vi.fn();
}

describe('TasksChart (Integration)', () => {
  let component: TasksChart;
  let fixture: ComponentFixture<TasksChart>;
  let mockChartDirective: MockBaseChartDirective;

  beforeEach(() => {
    mockChartDirective = new MockBaseChartDirective();

    TestBed.configureTestingModule({
      imports: [TasksChart],
      providers: [
        { provide: BaseChartDirective, useValue: mockChartDirective },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TasksChart);
    component = fixture.componentInstance;
    // No llamamos a fixture.detectChanges() aquí para evitar sobrescribir el ViewChild
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should have default values', () => {
    expect(component.type).toBe('bar');
    expect(component.height).toBe('400px');
    expect(component.showLegend).toBe(true);
    expect(component.refreshTrigger).toBe(0);
  });

  describe('ngOnChanges', () => {
    // Asignar manualmente el chart mock antes de cada test
    beforeEach(() => {
      (component as any).chart = mockChartDirective;
    });

    it('should call chart.update() when data changes', () => {
      const changes: SimpleChanges = {
        data: {
          currentValue: { labels: [], datasets: [] },
          previousValue: null,
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      component.ngOnChanges(changes);
      expect(mockChartDirective.update).toHaveBeenCalledTimes(1);
    });

    it('should call chart.update() when options changes', () => {
      const changes: SimpleChanges = {
        options: {
          currentValue: {},
          previousValue: null,
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      component.ngOnChanges(changes);
      expect(mockChartDirective.update).toHaveBeenCalledTimes(1);
    });

    it('should call chart.update() when type changes', () => {
      const changes: SimpleChanges = {
        type: {
          currentValue: 'line',
          previousValue: 'bar',
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      component.ngOnChanges(changes);
      expect(mockChartDirective.update).toHaveBeenCalledTimes(1);
    });

    it('should call chart.update() when refreshTrigger changes', () => {
      const changes: SimpleChanges = {
        refreshTrigger: {
          currentValue: 1,
          previousValue: 0,
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      component.ngOnChanges(changes);
      expect(mockChartDirective.update).toHaveBeenCalledTimes(1);
    });

    it('should not call chart.update() when unrelated input changes', () => {
      const changes: SimpleChanges = {
        height: {
          currentValue: '500px',
          previousValue: '400px',
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      component.ngOnChanges(changes);
      expect(mockChartDirective.update).not.toHaveBeenCalled();
    });

    it('should not throw if chart is undefined', () => {
      (component as any).chart = undefined;
      const changes: SimpleChanges = {
        data: {
          currentValue: { labels: [], datasets: [] },
          previousValue: null,
          firstChange: false,
          isFirstChange: () => false,
        },
      };
      expect(() => component.ngOnChanges(changes)).not.toThrow();
    });
  });
});
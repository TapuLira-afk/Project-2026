import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaggedTaskCounter } from './tagged-task-counter';
import { TaskManagementService } from '../../services/task-management-service';
import { Task } from '../../models/task';

describe('TaggedTaskCounter (Integration)', () => {
  let component: TaggedTaskCounter;
  let fixture: ComponentFixture<TaggedTaskCounter>;
  let mockTaskMS: { getTagsOfTaskCount: ReturnType<typeof vi.fn> };
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  const mockTask: Task = {
    id: 1,
    title: 'Task 1',
    description: '',
    status: 'To Do',
    tag: [{ id: 1, name: 'frontend' }],
  };

  beforeEach(() => {
    mockTaskMS = {
      getTagsOfTaskCount: vi.fn().mockReturnValue(2),
    };

    TestBed.configureTestingModule({
      imports: [TaggedTaskCounter],
      providers: [
        { provide: TaskManagementService, useValue: mockTaskMS },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaggedTaskCounter);
    component = fixture.componentInstance;
    component.task = mockTask;

    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => { });
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it('should be created', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should compute countTag using TaskManagementService.getTagsOfTaskCount', () => {
    fixture.detectChanges();

    expect(mockTaskMS.getTagsOfTaskCount).toHaveBeenCalledWith(mockTask);
    expect(component.countTag()).toBe(2);
  });

  it('should call ngOnInit and log the count and DOM text', () => {
    fixture.detectChanges(); // dispara ngOnInit

    // El contador se renderiza en el DOM
    const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
    expect(badge.textContent).toContain('2');

    // Verificamos que console.log fue llamado con el número 2
    expect(consoleLogSpy).toHaveBeenCalledWith(2);
    // El segundo console.log es el textContent del DOM en el momento de ngOnInit,
    // que solo contiene "Total de tags" (la interpolación aún no se resuelve).
    expect(consoleLogSpy).toHaveBeenCalledWith('Total de tags');
  });

  it('should display the count in the template', () => {
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
    expect(badge).toBeTruthy();
    expect(badge.textContent).toContain('2');
  });

  it('should update displayed count when service returns different value', () => {
    mockTaskMS.getTagsOfTaskCount.mockReturnValue(5);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
    expect(badge.textContent).toContain('5');
  });
});
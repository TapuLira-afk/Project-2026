import { Component, inject, Input, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TasksServices } from '../../services/tasks-services';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-create-task',
  imports: [ReactiveFormsModule],
  templateUrl: './create-task.html',
  styleUrl: './create-task.scss',
  standalone: true,
})
export class CreateTask implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TasksServices);
  private readonly activeModal = inject(NgbActiveModal);

  @Input() statTask = '';

  formCreateTask!: FormGroup;

  ngOnInit(): void {
    this.formCreateTask = this.fb.group(
      {
        title: ['', Validators.required],
        description: [''],
        status: [{ value: this.statTask, disabled: true }],
      },
      { updateOn: 'blur' },
    );
  }

  onSubmit() {
    console.log(this.formCreateTask.value)
    const taskData = this.formCreateTask.getRawValue();
    console.log(taskData)

    const result = this.taskService.createTask(taskData);
    console.log(result);

    this.activeModal.close(taskData); // cierra y envía los datos
  }
}

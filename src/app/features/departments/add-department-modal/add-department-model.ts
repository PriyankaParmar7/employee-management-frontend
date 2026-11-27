import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
    DashboardService,
    CreateDepartmentRequest
} from '../../dashboard/dashboard.service';

@Component({
    selector: 'app-add-department-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './add-department-model.html',
    styleUrl: './add-department-modal.css'
})
export class AddDepartmentModal {

    @Output() closed = new EventEmitter<void>();
    @Output() created = new EventEmitter<void>();

    // Plain properties — safe with [(ngModel)]
    name = '';
    description = '';

    // Signals for UI state
    isSubmitting = signal(false);
    errorMessage = signal('');

    constructor(private dashboardService: DashboardService) { }

    onCancel(): void {
        this.closed.emit();
    }

    onSubmit(): void {
        this.errorMessage.set('');

        if (!this.name.trim()) {
            this.errorMessage.set('Department name is required.');
            return;
        }
        if (!this.description.trim()) {
            this.errorMessage.set('Description is required.');
            return;
        }

        this.isSubmitting.set(true);

        const request: CreateDepartmentRequest = {
            name: this.name.trim(),
            description: this.description.trim()
        };

        this.dashboardService.createDepartment(request).subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.created.emit();
            },
            error: (err) => {
                console.error('Failed to create department:', err);
                this.errorMessage.set('Failed to create department. Please try again.');
                this.isSubmitting.set(false);
            }
        });
    }
}
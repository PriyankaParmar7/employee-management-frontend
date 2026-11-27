import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService, Department as DepartmentModel } from '../dashboard/dashboard.service';
import { AddDepartmentModal } from './add-department-modal/add-department-modal';
import { DepartmentDetailModal } from './department-detail-modal/department-detail-modal';

@Component({
    selector: 'app-department',
    standalone: true,
    imports: [CommonModule, FormsModule, AddDepartmentModal, DepartmentDetailModal],
    templateUrl: './department.html',
    styleUrl: './department.css'
})
export class Department implements OnInit {

    departments = signal<DepartmentModel[]>([]);
    filteredDepartments = signal<DepartmentModel[]>([]);
    loading = signal(true);
    errorMessage = signal('');
    searchText = '';

    // Add modal
    isAddModalOpen = signal(false);

    // Detail modal
    selectedDepartment = signal<DepartmentModel | null>(null);

    // Delete state
    deletingId = signal<number | null>(null);

    constructor(private dashboardService: DashboardService) { }

    ngOnInit(): void {
        this.loadDepartments();
    }

    loadDepartments(): void {
        this.loading.set(true);
        this.errorMessage.set('');
        this.dashboardService.getDepartments().subscribe({
            next: (data) => {
                this.departments.set(data);
                this.filteredDepartments.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Failed to load departments:', err);
                this.errorMessage.set('Failed to load departments. Please try again.');
                this.loading.set(false);
            }
        });
    }

    onSearch(): void {
        const query = this.searchText.trim().toLowerCase();
        if (!query) {
            this.filteredDepartments.set(this.departments());
        } else {
            this.filteredDepartments.set(
                this.departments().filter(d =>
                    d.name.toLowerCase().includes(query) ||
                    d.description?.toLowerCase().includes(query)
                )
            );
        }
    }

    // Add modal
    openAddModal(): void { this.isAddModalOpen.set(true); }
    closeAddModal(): void { this.isAddModalOpen.set(false); }
    onDepartmentCreated(): void {
        this.isAddModalOpen.set(false);
        this.loadDepartments();
    }

    // Detail modal
    openDetailModal(dept: DepartmentModel): void {
        this.selectedDepartment.set(dept);
    }
    closeDetailModal(): void {
        this.selectedDepartment.set(null);
    }

    // Delete
    onDelete(event: MouseEvent, dept: DepartmentModel): void {
        event.stopPropagation(); // prevent card click opening detail modal
        if (!confirm(`Delete "${dept.name}"? This cannot be undone.`)) return;
        this.deletingId.set(dept.id);
        this.dashboardService.deleteDepartment(dept.id).subscribe({
            next: () => {
                this.deletingId.set(null);
                this.loadDepartments();
            },
            error: (err) => {
                console.error('Delete failed:', err);
                this.deletingId.set(null);
            }
        });
    }
}
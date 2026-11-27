import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    DashboardService,
    Department as DepartmentModel,
    Team,
    DepartmentEmployee
} from '../../dashboard/dashboard.service';

@Component({
    selector: 'app-department-detail-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './department-detail-modal.html',
    styleUrl: './department-detail-modal.css'
})
export class DepartmentDetailModal implements OnInit {

    @Input() department!: DepartmentModel;
    @Output() closed = new EventEmitter<void>();

    activeTab = signal<'teams' | 'employees'>('teams');

    teams = signal<Team[]>([]);
    employees = signal<DepartmentEmployee[]>([]);
    loadingTeams = signal(true);
    loadingEmployees = signal(false);
    teamsLoaded = signal(false);
    employeesLoaded = signal(false);

    constructor(private dashboardService: DashboardService) { }

    ngOnInit(): void {
        this.loadTeams();
    }

    loadTeams(): void {
        if (this.teamsLoaded()) return;
        this.loadingTeams.set(true);
        this.dashboardService.getTeamsByDepartment(this.department.id).subscribe({
            next: (data) => {
                this.teams.set(data);
                this.loadingTeams.set(false);
                this.teamsLoaded.set(true);
            },
            error: () => {
                this.loadingTeams.set(false);
                this.teamsLoaded.set(true);
            }
        });
    }

    loadEmployees(): void {
        if (this.employeesLoaded()) return;
        this.loadingEmployees.set(true);
        this.dashboardService.getDepartmentEmployees(this.department.id).subscribe({
            next: (data) => {
                this.employees.set(data);
                this.loadingEmployees.set(false);
                this.employeesLoaded.set(true);
            },
            error: () => {
                this.loadingEmployees.set(false);
                this.employeesLoaded.set(true);
            }
        });
    }

    switchTab(tab: 'teams' | 'employees'): void {
        this.activeTab.set(tab);
        if (tab === 'employees') this.loadEmployees();
    }

    onClose(): void {
        this.closed.emit();
    }
}
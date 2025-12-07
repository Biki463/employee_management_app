import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-project-employee',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './project-employees.html',
  styleUrls: ['./project-employees.css']
})
export class ProjectEmployeeComponent implements OnInit {

  projectEmployees: any[] = [];
  employees: any[] = [];
  projects: any[] = [];  // <<< Project list for dropdown

  formData = {
    empProjectId: '',
    projectId: '',   // Store projectId
    employeeId: '',  // Store employeeId
    assignedDate: '',
    role: ''
  };

  apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadProjects();
    this.loadEmployees();
    this.loadData();
  }

  // ======================
  // Load Employees for dropdown
  // ======================
  loadEmployees() {
    this.http.get(`${this.apiUrl}/employee`).subscribe({
      next: (res: any) => {
        this.employees = Array.isArray(res) ? res : [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading employees:', err)
    });
  }

  // ======================
  // Load Projects for dropdown
  // ======================
  loadProjects() {
    this.http.get(`${this.apiUrl}/project`).subscribe({
      next: (res: any) => {
        this.projects = Array.isArray(res) ? res : [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading projects:', err)
    });
  }

  // ======================
  // Load ProjectEmployee table
  // ======================
  loadData() {
    this.http.get(`${this.apiUrl}/projectEmployee`).subscribe({
      next: (res: any) => {
        this.projectEmployees = Array.isArray(res) ? res : [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading project employees:', err)
    });
  }

  // ======================
  // Submit form (Add or Update)
  // ======================
  submitForm(f: NgForm) {
    if (!f.valid) {
      alert('Please fill all fields');
      return;
    }

    // Generate unique empProjectId if adding new
    if (!this.formData.empProjectId) {
      this.formData.empProjectId = 'EP' + Date.now();
    }

    const exists = this.projectEmployees.find(
      p => p.empProjectId === this.formData.empProjectId
    );

    if (exists) {
      // Update existing record
      this.http.put(`${this.apiUrl}/projectEmployee/${this.formData.empProjectId}`, this.formData)
        .subscribe({
          next: () => {
            alert('Updated successfully');

            // Update table locally
            const index = this.projectEmployees.findIndex(
              p => p.empProjectId === this.formData.empProjectId
            );
            if (index !== -1) this.projectEmployees[index] = { ...this.formData };

            this.resetForm();
            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error updating record:', err)
        });
    } else {
      // Add new record
      this.http.post(`${this.apiUrl}/projectEmployee`, this.formData)
        .subscribe({
          next: () => {
            alert('Added successfully');

            // Push new record to table immediately
            this.projectEmployees.push({ ...this.formData });

            this.resetForm();
            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error adding record:', err)
        });
    }
  }

  // ======================
  // Edit existing record
  // ======================
  edit(empProjectId: string) {
    const record = this.projectEmployees.find(
      p => p.empProjectId === empProjectId
    );
    if (record) this.formData = { ...record };
  }

  // ======================
  // Delete record
  // ======================
  delete(empProjectId: string) {
    if (!confirm('Are you sure?')) return;

    this.http.delete(`${this.apiUrl}/projectEmployee/${empProjectId}`)
      .subscribe({
        next: () => {
          // Remove locally without refresh
          this.projectEmployees = this.projectEmployees.filter(
            p => p.empProjectId !== empProjectId
          );
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error deleting record:', err)
      });
  }

  // ======================
  // Reset form
  // ======================
  resetForm() {
    this.formData = {
      empProjectId: '',
      projectId: '',
      employeeId: '',
      assignedDate: '',
      role: ''
    };
  }
}

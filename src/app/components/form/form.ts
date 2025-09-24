import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  AbstractControl,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

@Component({
  selector: 'app-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './form.html',
  styleUrl: './form.scss',
})
export class Form implements OnInit {
  engineerForm!: FormGroup;
  minDate: Date;
  maxDate: Date;

  frameworkVersions = {
    angular: ['1.1.1', '1.2.1', '1.3.3'],
    react: ['2.1.2', '3.2.4', '4.3.1'],
    vue: ['3.3.1', '5.2.1', '5.1.3'],
  };

  frameworks = [
    { value: 'angular', viewValue: 'Angular' },
    { value: 'react', viewValue: 'React' },
    { value: 'vue', viewValue: 'Vue' },
  ];

  constructor(private fb: FormBuilder) {
    const currentYear = new Date().getFullYear();
    this.minDate = new Date(currentYear - 65, 0, 1);
    this.maxDate = new Date(currentYear - 18, 11, 31);
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setupFrameworkListener();
  }

  private initializeForm(): void {
    this.engineerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dateOfBirth: ['', Validators.required],
      framework: ['', Validators.required],
      frameworkVersion: [{ value: '', disabled: true }, Validators.required],
      email: ['', [Validators.required, Validators.email], [this.emailExistsValidator.bind(this)]],
      hobbies: this.fb.array([], Validators.required),
    });
  }

  private setupFrameworkListener(): void {
    this.engineerForm.get('framework')?.valueChanges.subscribe((framework) => {
      const versionControl = this.engineerForm.get('frameworkVersion');
      if (framework) {
        versionControl?.enable();
        versionControl?.setValue('');
      } else {
        versionControl?.disable();
        versionControl?.setValue('');
      }
    });
  }

  private emailExistsValidator(
    control: AbstractControl
  ): Observable<{ [key: string]: any } | null> {
    if (!control.value) {
      return of(null);
    }

    return of(control.value).pipe(
      delay(1000),
      map((email: string) => {
        if (email === 'test@test.test') {
          return { emailExists: true };
        }
        return null;
      })
    );
  }

  get hobbies(): FormArray {
    return this.engineerForm.get('hobbies') as FormArray;
  }

  addHobby(): void {
    this.hobbies.push(this.createHobbyGroup());
  }

  removeHobby(index: number): void {
    this.hobbies.removeAt(index);
  }

  private createHobbyGroup(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      duration: ['', [Validators.required, Validators.pattern(/^\d+\s+(month|year|week|day)s?$/)]],
    });
  }

  getAvailableVersions(): string[] {
    const framework = this.engineerForm.get('framework')?.value;
    return framework
      ? this.frameworkVersions[framework as keyof typeof this.frameworkVersions]
      : [];
  }

  private formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  onSubmit(): void {
    if (this.engineerForm.valid) {
      const formValue = this.engineerForm.getRawValue();

      const submissionData = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        dateOfBirth: this.formatDate(formValue.dateOfBirth),
        framework: formValue.framework,
        frameworkVersion: formValue.frameworkVersion,
        email: formValue.email,
        hobbies: formValue.hobbies,
      };

      console.log('Submitting data:', submissionData);
      alert('Form submitted successfully! Check console for data.');
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.engineerForm.controls).forEach((key) => {
      const control = this.engineerForm.get(key);
      if (control instanceof FormGroup) {
        this.markNestedFormGroupTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  private markNestedFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.markNestedFormGroupTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  onReset(): void {
    this.engineerForm.reset();
    this.hobbies.clear();
  }
}

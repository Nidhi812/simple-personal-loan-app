import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';

@Component({
  selector: 'app-personal-details',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './personal-details.html',
  styleUrl: './personal-details.css',
})
export class PersonalDetails {
  /** Flag for transient success popup */
  showSuccess = false;
  /** Reactive form instance holding all personal detail controls */
  form: FormGroup;
  /** Gender options rendered as radio buttons */
  genders = ['Male', 'Female', 'Third Gender'];
  /** Employment type select options */
  employmentTypes = ['Salaried', 'Self-Employed', 'Retired', 'Student', 'Unemployed'];
  readonly MIN_AGE = 18;
  readonly MAX_AGE = 80;
  // Stepper model: only first step unlocked initially
  steps = [
    { label: 'Personal details', locked: false },
    { label: 'Income verification', locked: true },
    { label: 'Employment details', locked: true }
  ];
  currentIndex = 0;

  constructor(private fb: FormBuilder) {
    // Build the reactive form with validators
    this.form = this.fb.group({
      fullName: ['', [
        Validators.required,
        Validators.pattern(/^(?=.{2,100}$)[A-Za-z][A-Za-z.\s]*[A-Za-z.]$/)
      ]],
      gender: ['', Validators.required],
      dob: ['', [Validators.required, this.dateOfBirthValidator.bind(this)]],
      pan: ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/)]],
      employmentType: ['', Validators.required],
      pinCode: ['', [Validators.required, Validators.pattern(/^[0-9]\d{6}$/)]],
      acceptTerms: [false, Validators.requiredTrue],
      cibilConsent: [false, Validators.requiredTrue],
      marketingOptIn: [false]
    });
  }

  c(name: string): AbstractControl { return this.form.get(name)!; }

  onPanInput(e: Event) {
    const input = e.target as HTMLInputElement;
    const upper = input.value.toUpperCase();
    if (upper !== input.value) this.c('pan').setValue(upper, { emitEvent: false });
  }

  onDobInput(e: Event) {
    const input = e.target as HTMLInputElement;
    let v = input.value.replace(/[^\d]/g, '').slice(0, 8);
    if (v.length >= 5) v = v.replace(/(\d{2})(\d{2})(\d{1,4})/, '$1/$2/$3');
    else if (v.length >= 3) v = v.replace(/(\d{2})(\d{1,2})/, '$1/$2');
    this.c('dob').setValue(v, { emitEvent: false });
  }

  dateOfBirthValidator(control: AbstractControl) {
    const raw: string = String(control.value ?? '').trim();

    // Must match DD/MM/YYYY
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
      return { dobFormat: true };
    }

    const [dd, mm, yyyy] = raw
      .split('/')
      .map((n: string) => parseInt(n, 10));

    // Check real calendar date
    const dt = new Date(yyyy, mm - 1, dd);
    const isValidDate =
      dt.getFullYear() === yyyy &&
      dt.getMonth() === mm - 1 &&
      dt.getDate() === dd;

    if (!isValidDate) return { dobInvalid: true };

    // Age limits (adjust if you changed these in your component)
    const MIN_AGE = 18;
    const MAX_AGE = 80;

    const today = new Date();
    let age = today.getFullYear() - yyyy;
    const birthdayThisYear = new Date(today.getFullYear(), mm - 1, dd);
    if (today < birthdayThisYear) age--;

    if (age < MIN_AGE) return { dobTooYoung: { min: MIN_AGE, age } };
    if (age > MAX_AGE) return { dobTooOld: { max: MAX_AGE, age } };
    return null;
  }
  onPinInput(event: any) {
  event.target.value = event.target.value.replace(/[^0-9]/g, '');
}

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const payload = {
      fullNameOnPan: this.c('fullName').value.trim(),
      gender: this.c('gender').value,
      dob: this.c('dob').value,
      pan: this.c('pan').value,
      employmentType: this.c('employmentType').value,
      pinCode: this.c('pinCode').value,
      consent: {
        termsAccepted: this.c('acceptTerms').value,
        cibilConsent: this.c('cibilConsent').value,
        marketingOptIn: this.c('marketingOptIn').value
      }
    };
    console.log('Submitting payload:', payload); // Debug: replace with API call later
    this.showSuccess = true;
    setTimeout(() => { this.showSuccess = false; }, 2500);
    this.form.reset();
    // Advance to next step (unlock next) if any remain
    if (this.currentIndex < this.steps.length - 1) {
      this.currentIndex++;
      this.steps[this.currentIndex].locked = false;
    }
  }

  // Added back button handler to satisfy template binding
  onBackRequest() {
    if (this.currentIndex > 0) {
      // Move back one step and re-lock downstream steps
      this.currentIndex--;
      for (let i = this.currentIndex + 1; i < this.steps.length; i++) {
        this.steps[i].locked = true;
      }
      return;
    }
    // If on first step, fallback to browser history (optional)
    if (window.history.length > 1) window.history.back();
    else console.log('Already at first step');
  }
}

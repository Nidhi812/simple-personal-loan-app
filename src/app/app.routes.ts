import { Routes } from '@angular/router';
import { PersonalDetails } from './pages/personal-details/personal-details';

export const routes: Routes = [
    
{ path: '', redirectTo: 'personal-details', pathMatch: 'full' },
  { path: 'personal-details', component: PersonalDetails }

];

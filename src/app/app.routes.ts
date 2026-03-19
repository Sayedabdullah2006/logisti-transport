import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/transport-directory-page/transport-directory-page').then(
        (m) => m.TransportDirectoryPage,
      ),
  },
  {
    path: 'create-request',
    loadComponent: () =>
      import('./components/create-transport-request/create-transport-request').then(
        (m) => m.CreateTransportRequest,
      ),
  },
  {
    path: 'my-requests',
    loadComponent: () =>
      import('./components/my-transport-requests/my-transport-requests').then(
        (m) => m.MyTransportRequests,
      ),
  },
  {
    path: 'complaint',
    loadComponent: () =>
      import('./components/submit-complaint/submit-complaint').then(
        (m) => m.SubmitComplaint,
      ),
  },
  {
    path: 'carrier',
    loadComponent: () =>
      import('./components/carrier-dashboard/carrier-dashboard').then(
        (m) => m.CarrierDashboard,
      ),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then(
        (m) => m.AdminDashboard,
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/registration-page/registration-page').then(
        (m) => m.RegistrationPage,
      ),
  },
];

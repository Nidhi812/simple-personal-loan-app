// =============================================================================
// REMOTE APP - Module Federation Configuration (Personal Loan App)
// =============================================================================
// This file configures the personal-loan-app as a remote micro-frontend
// that can be consumed by the host application

const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  // Name of this remote application (must be unique)
  name: 'personal-loan-app',
  
  // The entry point file that will be loaded by the host
  filename: 'remoteEntry.js',
  
  // Expose components/modules that can be consumed by the host
  exposes: {
    // './Component' will be accessible as 'personalLoanApp/Component' in host
    './PersonalDetailsModule': './src/app/pages/personal-details/personal-details.ts',
  },

  // Shared dependencies with the host application
  shared: {
    ...shareAll({ 
      singleton: true,        // Prevent multiple instances of Angular
      strictVersion: true,    // Ensure version compatibility
      requiredVersion: 'auto' // Auto-detect required versions
    }),
  },

});

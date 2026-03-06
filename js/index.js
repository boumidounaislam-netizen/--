document.addEventListener('DOMContentLoaded', () => {
  const toggleCustomer = document.getElementById('toggle-customer');
  const toggleDriver = document.getElementById('toggle-driver');
  const customerForm = document.getElementById('customer-form');
  const driverForm = document.getElementById('driver-form');
  
  // Toggle Forms
  toggleCustomer.addEventListener('click', () => {
    toggleCustomer.classList.remove('bg-white/0', 'text-white', 'hover:bg-white/20');
    toggleCustomer.classList.add('bg-orange', 'text-navy');
    
    toggleDriver.classList.remove('bg-orange', 'text-navy');
    toggleDriver.classList.add('bg-white/0', 'text-white', 'hover:bg-white/20');
    
    driverForm.classList.add('hidden');
    driverForm.classList.remove('animate-fade-in', 'block');
    customerForm.classList.remove('hidden');
    customerForm.classList.add('animate-fade-in', 'block');
  });

  toggleDriver.addEventListener('click', () => {
    toggleDriver.classList.remove('bg-white/0', 'text-white', 'hover:bg-white/20');
    toggleDriver.classList.add('bg-orange', 'text-navy');
    
    toggleCustomer.classList.remove('bg-orange', 'text-navy');
    toggleCustomer.classList.add('bg-white/0', 'text-white', 'hover:bg-white/20');
    
    customerForm.classList.add('hidden');
    customerForm.classList.remove('animate-fade-in', 'block');
    driverForm.classList.remove('hidden');
    driverForm.classList.add('animate-fade-in', 'block');
  });

  // OTP Logic
  const inputs = document.querySelectorAll('#otp-modal input[type="text"]');
  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      if (e.target.value.length === 1 && index < inputs.length - 1) {
        inputs[index + 1].focus();
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && e.target.value.length === 0 && index > 0) {
        inputs[index - 1].focus();
      }
    });
  });
});

let currentRole = 'customer';

function showOTP(role) {
  currentRole = role;
  const modal = document.getElementById('otp-modal');
  modal.classList.remove('hidden');
  // clear inputs
  document.querySelectorAll('#otp-modal input[type="text"]').forEach(input => input.value = '');
  document.querySelectorAll('#otp-modal input[type="text"]')[0].focus();
  
  const verifyBtn = document.getElementById('verify-btn');
  verifyBtn.onclick = function() {
    simulateOTPVerification();
  };
}

function closeOTP() {
  const modal = document.getElementById('otp-modal');
  modal.classList.add('hidden');
}

function simulateOTPVerification() {
  const spinner = document.getElementById('verify-spinner');
  spinner.classList.remove('hidden');
  
  // Simulate network delay
  setTimeout(() => {
    spinner.classList.add('hidden');
    closeOTP();
    if (currentRole === 'customer') {
      window.location.href = 'customer.html';
    } else {
      window.location.href = 'driver.html';
    }
  }, 1500);
}

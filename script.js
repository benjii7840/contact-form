document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    
    if (!form) {
        console.error("Form with ID 'contactForm' not found!");
        return;
    }
    
    console.log("Form found, adding event listeners");
    
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        console.log("Form submitted");
        handleFormSubmit(form);
    });

    // Add real-time validation on blur
    const inputs = form.querySelectorAll('input, textarea');
    console.log("Found inputs:", inputs.length);
    
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateSingleField(input);
        });
    });
});

function handleFormSubmit(form) {
    let isValid = true;
    
    // Clear all previous errors
    clearAllErrors(form);
    
    // Get all required fields
    const requiredFields = form.querySelectorAll("[required]");
    
    requiredFields.forEach(field => {
        if (!validateSingleField(field)) {
            isValid = false;
        }
    });

    // If form is valid, show success message
    if (isValid) {
        console.log("Form is valid, showing toast"); // Debug log
        showToast("✅ Message sent successfully! Thank you for contacting us.");
        
        // Small delay before reset to ensure toast appears
        setTimeout(() => {
            form.reset();
            
            // Clear any remaining aria-invalid attributes
            requiredFields.forEach(field => {
                field.removeAttribute('aria-invalid');
            });
        }, 100);
    } else {
        console.log("Form is invalid"); // Debug log
        // Focus on first error field
        const firstError = form.querySelector('[aria-invalid="true"]');
        if (firstError) {
            firstError.focus();
        }
    }
}

function validateSingleField(field) {
    let isValid = true;
    const fieldId = field.id;
    
    // Remove existing error for this field
    clearFieldError(field);
    
    // Check if field is empty (for required fields)
    if (field.hasAttribute('required')) {
        if (field.type === 'checkbox') {
            if (!field.checked) {
                showError(field, "This field is required");
                isValid = false;
            }
        } else if (field.type === 'radio') {
            // For radio buttons, check if any in the group is selected
            const radioGroup = document.querySelectorAll(`input[name="${field.name}"]`);
            const isSelected = Array.from(radioGroup).some(radio => radio.checked);
            if (!isSelected) {
                showError(field, "Please select an option");
                isValid = false;
            }
        } else {
            if (!field.value.trim()) {
                showError(field, "This field is required");
                isValid = false;
            }
        }
    }
    
    // Email format validation (only if field has value)
    if (field.type === 'email' && field.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value.trim())) {
            showError(field, "Please enter a valid email address");
            isValid = false;
        }
    }
    
    return isValid;
}

function showError(field, message) {
    // Create error element
    const errorElement = document.createElement("span");
    errorElement.className = "error-message";
    errorElement.textContent = message;
    errorElement.id = field.id + "-error";
    errorElement.setAttribute("role", "alert");
    
    // Insert error message after the field
    if (field.type === 'radio') {
        // For radio buttons, insert after the radio group container
        const radioContainer = field.closest('.query-type');
        if (radioContainer) {
            radioContainer.parentNode.insertBefore(errorElement, radioContainer.nextSibling);
        }
    } else {
        field.parentNode.appendChild(errorElement);
    }
    
    // Mark field as invalid
    field.setAttribute("aria-invalid", "true");
    
    // Update aria-describedby to include error
    const currentDescribedBy = field.getAttribute("aria-describedby") || "";
    if (!currentDescribedBy.includes(errorElement.id)) {
        field.setAttribute("aria-describedby", 
            currentDescribedBy ? `${currentDescribedBy} ${errorElement.id}` : errorElement.id
        );
    }
}

function clearFieldError(field) {
    // Remove error message
    const errorElement = document.getElementById(field.id + "-error");
    if (errorElement) {
        errorElement.remove();
    }
    
    // For radio buttons, also check for errors in the radio group
    if (field.type === 'radio') {
        const radioGroup = document.querySelectorAll(`input[name="${field.name}"]`);
        radioGroup.forEach(radio => {
            const radioError = document.getElementById(radio.id + "-error");
            if (radioError) {
                radioError.remove();
            }
            radio.removeAttribute("aria-invalid");
        });
    }
    
    // Remove aria-invalid attribute
    field.removeAttribute("aria-invalid");
}

function clearAllErrors(form) {
    // Remove all error messages
    form.querySelectorAll(".error-message").forEach(error => error.remove());
    
    // Remove all aria-invalid attributes
    form.querySelectorAll("[aria-invalid]").forEach(field => {
        field.removeAttribute("aria-invalid");
    });
}

function showToast(message) {
    console.log("showToast called with message:", message); // Debug log
    
    // Remove any existing toasts first
    const existingToasts = document.querySelectorAll('.toast');
    existingToasts.forEach(toast => toast.remove());
    
    // Create toast element
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "assertive");
    
    console.log("Toast element created:", toast); // Debug log
    
    // Add to page
    document.body.appendChild(toast);
    
    console.log("Toast added to body"); // Debug log
    
    // Force a reflow to ensure the element is rendered
    toast.offsetHeight;
    
    // Remove after animation completes
    setTimeout(() => {
        if (toast.parentNode) {
            console.log("Removing toast"); // Debug log
            toast.remove();
        }
    }, 3000);
}
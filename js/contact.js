/**
 * Contact Form — FormSubmit integration with client-side validation
 *
 * Free, no signup: submissions are emailed to the address in FORMSUBMIT_URL
 * via https://formsubmit.co (AJAX endpoint).
 *
 * One-time activation: the first submission triggers an activation email
 * to that inbox. Click the activation link in it once, and every later
 * submission is delivered. Until activated, FormSubmit replies with
 * success:"false" and the visitor sees the direct-email fallback message.
 */

(function () {
    'use strict';

    var FORMSUBMIT_URL = 'https://formsubmit.co/ajax/ezz.eldin.emad@outlook.com';

    function initContactForm() {
        var form = document.getElementById('contact-form');
        if (!form) return;
        // Guard against double-init (self-init below plus any main.js call)
        if (form.dataset.contactInit === 'true') return;
        form.dataset.contactInit = 'true';

        var nameField = document.getElementById('name');
        var emailField = document.getElementById('email');
        var subjectField = document.getElementById('subject');
        var messageField = document.getElementById('message');

        // Real-time validation on blur
        if (nameField) {
            nameField.addEventListener('blur', function () {
                var result = validateRequired(nameField.value, 'Name');
                if (!result.valid) showFieldError(nameField, result.error);
                else clearFieldError(nameField);
            });
        }

        if (emailField) {
            emailField.addEventListener('blur', function () {
                var result = validateEmail(emailField.value);
                if (!result.valid) showFieldError(emailField, result.error);
                else clearFieldError(emailField);
            });
        }

        if (subjectField) {
            subjectField.addEventListener('blur', function () {
                var result = validateRequired(subjectField.value, 'Subject');
                if (!result.valid) showFieldError(subjectField, result.error);
                else clearFieldError(subjectField);
            });
        }

        if (messageField) {
            messageField.addEventListener('blur', function () {
                var result = validateMinLength(messageField.value, 10, 'Message');
                if (!result.valid) showFieldError(messageField, result.error);
                else clearFieldError(messageField);
            });
        }

        // Form submission
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var submitBtn = document.getElementById('submit-btn');
            var submitText = document.getElementById('submit-text');
            var submitLoading = document.getElementById('submit-loading');
            var formMessage = document.getElementById('form-message');

            // Honeypot check (spam protection)
            var honeypot = form.querySelector('[name="_gotcha"]');
            if (honeypot && honeypot.value) return; // bot detected

            // Gather and normalize form data
            var formData = {
                name: normalizeWhitespace(nameField.value),
                email: emailField.value.trim(),
                subject: normalizeWhitespace(subjectField.value),
                message: normalizeWhitespace(messageField.value)
            };

            // Clear previous errors
            clearFormErrors(form);

            // Validate
            var validation = validateContactForm(formData);
            if (!validation.valid) {
                var firstError = null;
                if (validation.errors.name) {
                    showFieldError(nameField, validation.errors.name);
                    if (!firstError) firstError = validation.errors.name;
                }
                if (validation.errors.email) {
                    showFieldError(emailField, validation.errors.email);
                    if (!firstError) firstError = validation.errors.email;
                }
                if (validation.errors.subject) {
                    showFieldError(subjectField, validation.errors.subject);
                    if (!firstError) firstError = validation.errors.subject;
                }
                if (validation.errors.message) {
                    showFieldError(messageField, validation.errors.message);
                    if (!firstError) firstError = validation.errors.message;
                }
                showFormStatus(firstError, 'error');
                return;
            }

            // Disable button, show loading
            submitBtn.disabled = true;
            submitText.classList.add('hidden');
            submitLoading.classList.remove('hidden');
            formMessage.classList.add('hidden');

            // Submit via FormSubmit (free AJAX endpoint, no signup)
            fetch(FORMSUBMIT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    _subject: formData.subject,
                    message: formData.message,
                    _template: 'table',
                    _captcha: 'false',
                    _honey: '' // FormSubmit honeypot
                })
            })
                .then(function (response) {
                    return response.json().catch(function () { return {}; }).then(function (data) {
                        // FormSubmit can return HTTP 200 with success:"false"
                        // (e.g. the form still needs one-time activation).
                        if (response.ok && (data.success === true || data.success === 'true')) {
                            showFormStatus('Message sent successfully! I\'ll get back to you soon.', 'success');
                            form.reset();
                            clearFormErrors(form);
                        } else {
                            console.error('FormSubmit:', data.message || ('HTTP ' + response.status));
                            showFormStatus('Failed to send message. Please try again or email me directly at ezz.eldin.emad@outlook.com.', 'error');
                        }
                    });
                })
                .catch(function (err) {
                    console.error('Contact form error:', err);
                    showFormStatus('Failed to send message. Please try again or email me directly at ezz.eldin.emad@outlook.com.', 'error');
                })
                .finally(function () {
                    submitBtn.disabled = false;
                    submitText.classList.remove('hidden');
                    submitLoading.classList.add('hidden');
                });
        });
    }

    /**
     * Display success or error message below the form
     */
    function showFormStatus(message, type) {
        var el = document.getElementById('form-message');
        if (!el) return;
        el.textContent = message;
        el.className = 'form-message form-message--' + type;
        el.classList.remove('hidden');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Expose init function globally so main.js can call it after rendering the template
    window.initContactForm = initContactForm;

    // Self-initialize: the form is static HTML, so don't rely on main.js.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initContactForm);
    } else {
        initContactForm();
    }

})();

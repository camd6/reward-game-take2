document.addEventListener('DOMContentLoaded', function () {
  // confirm delete forms
  document.querySelectorAll('form.inline-form').forEach(form => {
    const deleteBtn = form.querySelector('button.danger');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', function (e) {
        if (!confirm('Are you sure? This will permanently delete the user.')) {
          e.preventDefault();
        }
      });
    }
  });
});

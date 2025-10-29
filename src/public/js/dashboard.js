document.addEventListener('DOMContentLoaded', function () {
  const btn = document.getElementById('goldBtn');
  if (!btn) return;
  btn.addEventListener('click', async function (e) {
    e.preventDefault();
    btn.disabled = true;
    btn.textContent = 'Processing...';
    try {
      const resp = await fetch('/points/increment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'csrf-token': window.CSRF
        },
        body: JSON.stringify({ amount: 1 })
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert(data.error || 'Error claiming point');
        btn.disabled = false;
        btn.textContent = '+1 Point (gold)';
        return;
      }
      document.getElementById('points').textContent = data.points;
      document.getElementById('rank').textContent = data.rank;
      document.getElementById('streak').textContent = data.dailyStreak;
      btn.textContent = 'Claimed';
    } catch (err) {
      alert('Network error');
      btn.disabled = false;
      btn.textContent = '+1 Point (gold)';
    }
  });
});

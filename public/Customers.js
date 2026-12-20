async function loadSampleUsers() {
try {
        const response = await fetch('/sample-users');

        if (!response.ok) {
            throw new Error('Could not load sample users.');
        }

        const users = await response.json();

        const sampleDropdown = document.getElementById('sampleUser');

        users.forEach((user) => {
            const option = document.createElement('option');

            option.value = user.id;
            option.textContent = `Sample User ${user.id}`;

            sampleDropdown.appendChild(option);
        });

        sampleDropdown.addEventListener('change', () => {
            const selectedUser = users.find(
                (user) => String(user.id) === sampleDropdown.value
            );

            if (selectedUser) {
                document.getElementById('gender').value = selectedUser.gender;
                document.getElementById('age').value = selectedUser.age;
                document.getElementById('bmi').value = selectedUser.bmi;
                document.getElementById('hypertension').value = selectedUser.hypertension;
                document.getElementById('heartDisease').value = selectedUser.heart_disease;
                document.getElementById('smokingHistory').value = selectedUser.smoking_history;
                document.getElementById('hba1c').value = selectedUser.hba1c_level;
                document.getElementById('glucose').value = selectedUser.blood_glucose_level;
            } else {
                document.getElementById('predictionForm').reset();
            }
        });

    } catch (error) {
        console.error('Error loading sample users:', error);
        alert('Unable to load sample users. Please refresh the page.');
    }
}

window.addEventListener('DOMContentLoaded', loadSampleUsers);

document.getElementById('predictionForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const predictionData = {
        gender: document.getElementById('gender').value,
        age: Number(document.getElementById('age').value),
        hypertension: Number(document.getElementById('hypertension').value),
        heart_disease: Number(document.getElementById('heartDisease').value),
        smoking_history: document.getElementById('smokingHistory').value,
        bmi: Number(document.getElementById('bmi').value),
        hba1c_level: Number(document.getElementById('hba1c').value),
        blood_glucose_level: Number(document.getElementById('glucose').value),
        prediction_result: null
    };

    let riskScore = 0;

        if (predictionData.age >= 45) {
            riskScore += 1;
        }

        if (predictionData.bmi >= 30) {
            riskScore += 1;
        }

        if (predictionData.hypertension === 1) {
            riskScore += 1;
        }

        if (predictionData.heart_disease === 1) {
            riskScore += 1;
        }

        if (predictionData.hba1c_level >= 6.5) {
            riskScore += 2;
        } else if (predictionData.hba1c_level >= 5.7) {
            riskScore += 1;
        }

        if (predictionData.blood_glucose_level >= 126) {
            riskScore += 2;
        } else if (predictionData.blood_glucose_level >= 100) {
            riskScore += 1;
        }

        let riskCategory;

        if (riskScore >= 4) {
            riskCategory = 'High';
        } else if (riskScore >= 2) {
            riskCategory = 'Medium';
        } else {
            riskCategory = 'Low';
        }

    document.getElementById('results').classList.remove('hidden');

    document.getElementById('riskResult').textContent =
      `Your educational risk category is: ${riskCategory}. Your illustrative score is ${riskScore}.`;
    
    const chartCanvas = document.getElementById('riskChart');

    if (window.riskChart instanceof Chart) {
    window.riskChart.destroy();
    }

      window.riskChart = new Chart(chartCanvas, {
        type: 'bar',
        data: {
            labels: ['Your Illustrative Score'],
            datasets: [{
            label: 'Risk Score',
            data: [riskScore],
            backgroundColor: '#ffffffff',
            borderColor: '#000000ff',
            borderWidth: 1
            }]
        },
        options: {
          responsive: true,
          scales: {
              y: {
                beginAtZero: true,
                min: 0,
                max: 6,
                ticks: {
                    stepSize: 1
                }
            }
        }
    }
});

    try {
        const response = await fetch('/predictions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(predictionData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to save submission.');
        }

        Swal.fire({
            title: 'Your Educational Risk Indicator',
            html: `
              <h2>${riskCategory} Risk Category</h2>
              <p>Score: ${riskScore}</p>
              <p>This is an educational estimate, not a medical diagnosis or validated risk assessment.</p>
            `,
            icon: 'info'
        });

    } catch (error) {
        console.error('Submission error:', error);

        Swal.fire({
            title: 'Error',
            text: 'Your information could not be saved. Please try again.',
            icon: 'error'
        });
    }
});

async function loadVisitorLocation() {
    try {
        const response = await fetch('/location');

        if (!response.ok) {
            throw new Error('Unable to retrieve location.');
        }

        const location = await response.json();

        document.getElementById('visitorLocation').textContent =
            `Approximate location: ${location.city}, ${location.region}, ${location.country}`;

    } catch (error) {
        console.error('Location error:', error);

        document.getElementById('visitorLocation').textContent =
            'Visitor location unavailable.';
    }
}

window.addEventListener('DOMContentLoaded', loadVisitorLocation);

// gets the dropdown list when the page loads
document.addEventListener('DOMContentLoaded', () => {

    // finds the dropdowns in the HTML
   const mealTypeOptions = document.getElementById('meal-type-options');
    const cuisineOptions = document.getElementById('cuisine-options');


    fetch('/api/recipe-options')
        .then(response => response.json())
        .then(data => {

// adds meal types as checkboxes
data.mealTypes.forEach(meal => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');

    checkbox.type = 'checkbox';
    checkbox.name = 'meal-type';
    checkbox.value = meal.meal_type_id;

    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(meal.meal_type_name));

    mealTypeOptions.appendChild(label);
});

// adds cuisines as checkboxes
data.cuisines.forEach(cuisine => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');

    checkbox.type = 'checkbox';
    checkbox.name = 'cuisine';
    checkbox.value = cuisine.cuisine_id;

    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(cuisine.cuisine_name));

    cuisineOptions.appendChild(label);
});

        })
        .catch(error => {
            console.log('Error loading recipe options:', error);
        });
        //find the ingredient section
        const ingredientContainer = document.getElementById('ingredient-container');

        //find the add ingredient button
        const addIngredientButton = document.getElementById('add-ingredient');

        //adds another ingreient row
      // adds another ingredient row
addIngredientButton.addEventListener('click', () => {
    const newRow = ingredientContainer.querySelector('.ingredient-row').cloneNode(true);

    newRow.querySelectorAll('input').forEach(input => {
        input.value = '';
    });

    newRow.querySelectorAll('select').forEach(select => {
        select.selectedIndex = 0;
    });

    newRow.querySelector('.other-measurement').style.display = 'none';

    ingredientContainer.appendChild(newRow);
});

        //deletes an ingredient row
        ingredientContainer.addEventListener('click', (event) => {
            if (event.target.classList.contains('delete-button')) {
                const rows = ingredientContainer.querySelectorAll('.ingredient-row');

                if (rows.length > 1) {
                    event.target.closest('.ingredient-row').remove();
                } else {
                    rows[0].querySelectorAll('input').forEach(input => {
                        input.value = '';
                    });
                }
            }
        });

        //shows the text box when Other is selected
// shows the text box when Other is selected
ingredientContainer.addEventListener('change', (event) => {
    if (event.target.classList.contains('measurement-select')) {

        const row = event.target.closest('.ingredient-row');
        const otherInput = row.querySelector('.other-measurement');

        if (event.target.value === 'other') {
            otherInput.style.display = 'block';
        } else {
            otherInput.style.display = 'none';
            otherInput.value = '';
        }
    }
});
        //saves the recipe when the form is submitted
        document.getElementById('add-recipe-form').addEventListener('submit', (event) => {
            event.preventDefault();

            const formData = new FormData(event.target);

            fetch('/add-recipe', {
                method: 'POST',
                credentials: 'same-origin',
                body:formData
            })
            .then(response => {
                if (response.redirected) {
                    window.location.href = response.url;
                } else {
                    return response.text().then(message => alert(message));
                }
            })
            .catch(error => alert('Error saving recipe: ' + error));
        });

});
    
